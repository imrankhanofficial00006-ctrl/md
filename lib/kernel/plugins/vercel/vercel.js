// cr: Abdul MD
// Deploy ke Vercel seedha se chat. Use karta hai token Vercel ka Sender (.setvercel); owner ijazat istemal karein default config.js.
//   .setvercel <token> [teamId] save karein token milikmu (chat Private)
//   .deployvercel <naam>   bhejein / reply file .html ya .zip -> online di https://<naam>.vercel.app
//   .redeployvercel <naam> deploy repeat Version aakhri (istemal hota hai baad tabdeel karein env)
//   .envvercel <naam> KEY=VALUE (ijazat bohot Row) set environment variable project
//   .listvercel            list project
//   .delvercel <naam> ya   delete karein project
//   .adddomain <proyek> <domain> install karein domain (misaal: Shop.com ya shop.Shop.com)
//   .addsub <proyek> <sub> <domain> install karein subdomain (misaal: .addsub Shop shop Shop.com)
//   .listdomain <proyek>                  list domain project
//   .cekdomain <proyek> <domain>          verifikasi + check karein DNS
//   .gantidomain <proyek> <purana> <naya>   badlein domain purana ke sath jo naya
//   .deldomain <proyek> <domain>          lepas domain se project
import AdmZip from 'adm-zip'
import { isType, mediaNode } from '../../lib/core/system.js'
import { resolve as resolveCred } from '../../lib/core/usercreds.js'

const API = 'https://api.vercel.com'
const MAX_TOTAL = 40 * 1024 * 1024 // total fill karein deploy (baad ekstrak)
const MAX_FILES = 1500
const SKIP = /(^|\/)(node_modules|\.git|__MACOSX|\.vercel)(\/|$)|(^|\/)\.DS_Store$|(^|\/)\.env(\.(local|production|development))?$/i
const sleep = (ms) => new Promise(r => setTimeout(r, ms))

async function api(path, { method = 'GET', body } = {}) {
    const c = resolveCred('vercel')
    if (!c.token) throw new Error('Token Vercel Aapne abhi nahi diset. Open karein chat Private bot phir type karein: .setvercel <token>\n(ke liye token mein vercel.com/account/tokens)')
    const url = new URL(API + path)
    if (c.teamId) url.searchParams.set('teamId', c.teamId)
    const res = await fetch(url, {
        method,
        headers: { Authorization: `Bearer ${c.token}`, 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(120000)
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(data.error?.message || `Vercel HTTP ${res.status}`)
    return data
}

// naam project Vercel: Letter chota, number, . _ - (baghair "---"), Max 100
const slug = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/-{3,}/g, '--').replace(/^[-.]+|[-.]+$/g, '').slice(0, 52)

function collectFiles(buf, fileName = '', mimetype = '') {
    const isZip = /\.zip$/i.test(fileName) || /zip/i.test(mimetype) || (buf[0] === 0x50 && buf[1] === 0x4b)
    if (!isZip) {
        const name = /\.html?$/i.test(fileName) || !fileName ? 'index.html' : fileName.replace(/[\\/]/g, '_')
        return [{ file: name, data: buf.toString('base64'), encoding: 'base64' }]
    }
    const entries = new AdmZip(buf).getEntries().filter(e => !e.isDirectory)
    let names = entries.map(e => e.entryName.replace(/\\/g, '/'))
    if (names.some(n => n.startsWith('/') || n.split('/').includes('..'))) throw new Error('Zip contains path dangerous, rejected.')
    // zip se "Compress folder" aam taur par ke paas hai ek folder induk: buang taake index.html maujood hai mein root
    const roots = new Set(names.map(n => n.split('/')[0]))
    const strip = roots.size === 1 && names.every(n => n.includes('/'))
    const out = []
    let total = 0
    entries.forEach((e, i) => {
        const rel = strip ? names[i].split('/').slice(1).join('/') : names[i]
        if (!rel || SKIP.test(rel)) return
        total += e.header.size
        if (total > MAX_TOTAL) throw new Error('Fill karein zip bohot bada hai (Max 40 MB baad diekstrak).')
        out.push({ file: rel, data: e.getData().toString('base64'), encoding: 'base64' })
    })
    if (!out.length) throw new Error('Zip khali.')
    if (out.length > MAX_FILES) throw new Error(`Bohot zyada hai file (${out.length}, Max ${MAX_FILES}).`)
    return out
}

async function waitReady(id) {
    for (let i = 0; i < 60; i++) { // Max ~3 minute
        const d = await api(`/v13/deployments/${id}`)
        if (d.readyState === 'READY') return d
        if (d.readyState === 'ERROR' || d.readyState === 'CANCELED') throw new Error(`Deploy ${d.readyState}: ${d.errorMessage || 'check karein log build mein dashboard Vercel'}`)
        await sleep(3000)
    }
    throw new Error('Deploy abhi nahi khatam baad 3 minute, check karein dashboard Vercel.')
}

const siteUrl = (d, name) => {
    const alias = (d.alias || []).filter(a => a.endsWith('.vercel.app')).sort((a, b) => a.length - b.length)[0]
    return `https://${alias || d.url || name + '.vercel.app'}`
}

const DOMAIN_RE = /^(?=.{4,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/
const cleanDomain = (s) => String(s || '').toLowerCase().trim().replace(/^https?:\/\//, '').replace(/[\/?#].*$/, '').replace(/\.$/, '')
const pj = (s) => encodeURIComponent(slug(s))
const dj = (s) => encodeURIComponent(s)

// Hint DNS: apex -> A record, subdomain -> CNAME (+ TXT agar domain abhi nahi Verified)
async function dnsText(domain, info = {}) {
    const apexName = info.apexName || domain.split('.').slice(-2).join('.')
    const isApex = apexName === domain
    const c = await api(`/v6/domains/${dj(domain)}/config`).catch(() => null)
    const cname = c?.recommendedCNAME?.[0]?.value || 'cname.vercel-dns.com'
    const ip = [].concat(c?.recommendedIPv4?.[0]?.value || '76.76.21.21')[0]
    const host = isApex ? '@' : domain.slice(0, -(apexName.length + 1))
    let t = '📌 *Set karein DNS mein jagah domain aap bought:*\n' + (isApex ? `A      @   →  ${ip}\nCNAME  www →  ${cname}` : `CNAME  ${host}  →  ${cname}`)
    if (info.verified === false && info.verification?.length) {
        t += '\n\n🔐 *Verifikasi kepemilikan (mandatory):*\n' + info.verification.map(v => `${v.type}  ${v.domain}  →  ${v.value}`).join('\n')
    }
    return t + '\n\nDNS zaroorat hai kuch minute pahunch gaya jam ke liye Active.'
}

let handler = async (m, { sock, jid, text = '', command, prefix, reply, example }) => {
    const p0 = prefix || '.'
    const arg = text.trim()
    const progress = await reply('⏳ Processing...').catch(() => null)
    const upd = (t) => (progress?.key ? sock.sendMessage(jid, { text: t, edit: progress.key }).catch(() => reply(t)) : reply(t))

    try {
        if (command === 'listvercel') {
            const { projects = [] } = await api('/v9/projects?limit=30')
            if (!projects.length) return upd('Abhi maujood nahi hai project mein Account Vercel ye.')
            return upd('▲ *PROJECT VERCEL*\n\n' + projects.map((p, i) => `${i + 1}. ${p.name}\n   https://${p.targets?.production?.alias?.[0] || p.name + '.vercel.app'}`).join('\n'))
        }

        if (command === 'delvercel') {
            const [name, ok] = arg.split(/\s+/)
            if (!name) return upd(`Misaal: ${p0}delvercel namaproject ya`)
            if (!/^(ya|yes|y)$/i.test(ok || '')) return upd(`Delete kar raha project nahi sakta hai cancelled.\nType karein: ${p0}delvercel ${name} ya`)
            await api(`/v9/projects/${encodeURIComponent(name)}`, { method: 'DELETE' })
            return upd(`🗑️ Project ${name} delete kiya gaya.`)
        }

        if (command === 'envvercel') {
            const [name, ...rest] = arg.split('\n')[0].split(/\s+/).concat(arg.split('\n').slice(1))
            const lines = rest.join('\n').split('\n').map(l => l.trim()).filter(l => /^[A-Za-z_][A-Za-z0-9_]*=/.test(l))
            if (!name || !lines.length) return upd(`Misaal:\n${p0}envvercel namaproject\nGOPAY_EMAIL=a@b.com\nINTERNAL_TOKEN=khufiya\n\n(project zaroori hai ho chuka kabhi mein-deploy. Istemal karein chat mein Private, phir redeploy.)`)
            const body = lines.map(l => { const i = l.indexOf('='); return { key: l.slice(0, i), value: l.slice(i + 1).replace(/^["']|["']$/g, ''), type: 'encrypted', target: ['production', 'preview', 'development'] } })
            await api(`/v10/projects/${encodeURIComponent(name)}/env?upsert=true`, { method: 'POST', body })
            return upd(`✅ ${body.length} env diset di ${name}: ${body.map(b => b.key).join(', ')}\nJalankan ${p0}redeployvercel ${name} taake valid hai.`)
        }

        if (command === 'redeployvercel') {
            if (!arg) return upd(`Misaal: ${p0}redeployvercel namaproject`)
            const name = slug(arg.split(/\s+/)[0])
            const { deployments = [] } = await api(`/v6/deployments?app=${encodeURIComponent(name)}&limit=1&target=production`)
            if (!deployments[0]) return upd('Abhi maujood nahi hai deployment produksi ke liye project wo.')
            const d = await api('/v13/deployments?forceNew=1', { method: 'POST', body: { name, deploymentId: deployments[0].uid, target: 'production' } })
            await upd('🚀 Redeploy walking, waiting build...')
            const done = await waitReady(d.id)
            return upd(`✅ *REDEPLOY Khatam*\n${siteUrl(done, name)}`)
        }

        // ───── domain & subdomain ─────
        if (['adddomain', 'addsub', 'listdomain', 'cekdomain', 'deldomain', 'gantidomain'].includes(command)) {
            const [proj, a, b] = arg.split(/\s+/)
            const usage = {
                adddomain: `${p0}adddomain namaproject domain.com`,
                addsub: `${p0}addsub namaproject sub domain.com`,
                listdomain: `${p0}listdomain namaproject`,
                cekdomain: `${p0}cekdomain namaproject domain.com`,
                deldomain: `${p0}deldomain namaproject domain.com`,
                gantidomain: `${p0}gantidomain namaproject domainlama.com domainbaru.com`
            }[command]
            if (!proj) return upd(`Misaal: ${usage}`)

            if (command === 'listdomain') {
                const { domains = [] } = await api(`/v9/projects/${pj(proj)}/domains`)
                if (!domains.length) return upd(`Project ${proj} abhi nahi ke paas hai domain.`)
                return upd(`🌐 *DOMAIN ${slug(proj)}*\n\n` + domains.map(d => `${d.verified ? '✅' : '⏳'} ${d.name}${d.redirect ? ` → ${d.redirect}` : ''}`).join('\n'))
            }

            if (command === 'adddomain' || command === 'addsub') {
                const domain = cleanDomain(b ? `${a}.${b}` : a) // dua argumen = sub + domain bunyadi
                if (!DOMAIN_RE.test(domain)) return upd(`Domain ghalat hai.\nMisaal: ${usage}`)
                const info = await api(`/v10/projects/${pj(proj)}/domains`, { method: 'POST', body: { name: domain } })
                return upd(`✅ *${domain}* shamil kiya gaya ke ${slug(proj)}\n\n${await dnsText(domain, info)}\n\nKe baad DNS diset: ${p0}cekdomain ${slug(proj)} ${domain}`)
            }

            const domain = cleanDomain(a)
            if (!DOMAIN_RE.test(domain)) return upd(`Domain ghalat hai.\nMisaal: ${usage}`)

            if (command === 'cekdomain') {
                await api(`/v9/projects/${pj(proj)}/domains/${dj(domain)}/verify`, { method: 'POST' }).catch(() => null)
                const info = await api(`/v9/projects/${pj(proj)}/domains/${dj(domain)}`)
                const c = await api(`/v6/domains/${dj(domain)}/config`).catch(() => null)
                if (info.verified && c && !c.misconfigured) return upd(`✅ ${domain} on aur DNS ho chuka sahi.\nhttps://${domain}`)
                return upd(`⏳ ${domain} abhi nahi Ready (${info.verified ? 'DNS abhi nahi mengarah ke Vercel' : 'abhi nahi Verified'}).\n\n${await dnsText(domain, info)}`)
            }

            if (command === 'deldomain') {
                await api(`/v9/projects/${pj(proj)}/domains/${dj(domain)}`, { method: 'DELETE' })
                return upd(`🗑️ ${domain} dilepas se ${slug(proj)}.`)
            }

            if (command === 'gantidomain') {
                const baru = cleanDomain(b)
                if (!DOMAIN_RE.test(baru)) return upd(`Misaal: ${usage}`)
                // add karein jo naya pehle, naya lepas jo purana, taake situs nahi sempat baghair domain
                const info = await api(`/v10/projects/${pj(proj)}/domains`, { method: 'POST', body: { name: baru } })
                await api(`/v9/projects/${pj(proj)}/domains/${dj(domain)}`, { method: 'DELETE' }).catch(() => null)
                return upd(`🔁 ${domain} change kiya ja sakta hai ke *${baru}*\n\n${await dnsText(baru, info)}`)
            }
        }

        // ───── deploy file ─────
        const type = ['documentMessage'].find(t => isType(m, t))
        const media = type && mediaNode(m, type)
        if (!media?.download) return upd(`Bhejein ya reply karein file *.html* / *.zip* ke sath caption:\n${p0}${command} namaproject\n\nZip ijazat contains site statis ya project Node (folder api/, package.json, vercel.json).`)

        const fileName = media.node.fileName || media.node.title || ''
        const name = slug(arg.split(/\s+/)[0] || fileName.replace(/\.[a-z0-9]+$/i, '')) || 'lynnx-' + Date.now().toString(36)
        const buf = await media.download()
        if (!buf?.length) throw new Error('File nakaam downloaded.')

        const files = collectFiles(buf, fileName, media.node.mimetype)
        await upd(`⬆️ Upload ${files.length} file ke Vercel (${name})...`)
        const dep = await api('/v13/deployments?skipAutoDetectionConfirmation=1', {
            method: 'POST',
            body: { name, files, target: 'production', projectSettings: { framework: null } }
        })
        await upd('🔨 Build walking, waiting complete...')
        const done = await waitReady(dep.id)
        return upd(`✅ *DEPLOY Kamyab*\n\nProject : ${name}\nFile    : ${files.length}\nURL     : ${siteUrl(done, name)}\n\nAgar project zaroorat hai env, set ke sath ${p0}envvercel phir ${p0}redeployvercel ${name}`)
    } catch (e) {
        return upd(`❌ Nakaam: ${e.message}`)
    }
}

handler.command = [
  'vercel', 'adddomain', 'addsub', 'cekdomain', 'deldomain', 'delvercel', 'deployvercel', 'envvercel',
  'gantidomain', 'listdomain', 'listvercel', 'redeployvercel'
]
handler.help = ['vercel deployvercel <nama>', 'vercel redeployvercel <nama>', 'vercel envvercel <nama>', 'vercel listvercel', 'vercel delvercel <nama>', 'vercel adddomain <proyek> <domain>', 'vercel addsub <proyek> <sub> <domain>', 'vercel listdomain <proyek>', 'vercel cekdomain <proyek> <domain>', 'vercel gantidomain <proyek> <lama> <baru>', 'vercel deldomain <proyek> <domain>']
handler.tags = ['vercel']

export default handler
