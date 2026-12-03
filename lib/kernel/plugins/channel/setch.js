// cr: Abdul MD
import { saveDB } from '../../lib/core/system.js'

// ───────── helper saath (mein-import plugin channel doosra) ─────────
export class ChannelError extends Error {}

// Link: https://whatsapp.com/channel/<kode>[/<id paigham>]  |  ID: 1203630xxxxx@newsletter
export function parseRef(input) {
    const s = String(input || '').trim()
    let m = s.match(/whatsapp\.com\/channel\/([A-Za-z0-9_-]+)(?:\/(\d+))?/i)
    if (m) return { type: 'invite', code: m[1], serverId: m[2] || null }
    m = s.match(/^(\d{8,25})@newsletter$/i)
    if (m) return { type: 'jid', jid: `${m[1]}@newsletter` }
    return null
}

// Make sure karein Baileys ke paas hai fungsinya (agar nahi, dein paigham clear, nahi hai crash)
export function need(sock, ...fns) {
    const missing = fns.filter((f) => typeof sock[f] !== 'function')
    if (missing.length) throw new ChannelError(`Version Baileys Bot mein ye abhi nahi ke paas hai feature Channel (${missing.join(', ')}). Update Package baileys pehle.`)
}

const textOf = (v) => (v && typeof v === 'object' ? v.text ?? '' : v ?? '')

export function normalize(md) {
    const vm = md.viewer_metadata || {}
    return {
        id: md.id,
        name: String(textOf(md.name) || textOf(md.thread_metadata?.name) || '-'),
        desc: String(textOf(md.description) || textOf(md.thread_metadata?.description) || ''),
        invite: md.invite || md.thread_metadata?.invite || '',
        subs: Number(md.subscribers ?? md.thread_metadata?.subscribers_count ?? 0) || 0,
        verified: /verified/i.test(String(md.verification || md.thread_metadata?.verification || '')),
        created: Number(md.creation_time ?? md.thread_metadata?.creation_time ?? 0) || 0,
        role: String(vm.role || vm.view_role || '').toUpperCase(),
        state: String(md.state?.type ?? md.state ?? '')
    }
}

export async function metadata(sock, ref) {
    need(sock, 'newsletterMetadata')
    const md = ref.type === 'jid' ? await sock.newsletterMetadata('jid', ref.jid) : await sock.newsletterMetadata('invite', ref.code)
    if (!md || !md.id) throw new ChannelError('Channel nahi mila. Check karein link ya ID-.')
    return normalize(md)
}

export const isAdminRole = (role) => role === 'OWNER' || role === 'ADMIN'
export const link = (invite) => (invite ? `https://whatsapp.com/channel/${invite}` : '')

// Channel default save hota hai mein global.kdb (shamil hon Saved ki taraf se saveDB)
export const getCurrent = () => global.kdb?.channelKit?.current || null
export function setCurrent(c) {
    global.kdb.channelKit ||= {}
    global.kdb.channelKit.current = c
    try { saveDB(global.kdb) } catch {}
}

// Word pehla = link/ID Channel → toh Destination; agar nahi, istemal karein Channel default (.setch)
export async function pickTarget(sock, rawText, prefix = '.') {
    const raw = String(rawText || '')
    const m = raw.match(/^\s*(\S+)\s*([\s\S]*)$/)
    if (m && parseRef(m[1])) {
        const ref = parseRef(m[1])
        const md = await metadata(sock, ref)
        return { id: md.id, name: md.name, role: md.role, rest: m[2].trim(), serverId: ref.serverId, md }
    }
    const cur = getCurrent()
    if (!cur) throw new ChannelError(`Abhi nahi maujood hai Channel Destination. Set karein pehle ke sath: ${prefix}setch <link saluran>\n(ya likhein link Channel mein start command ye)`)
    return { id: cur.id, name: cur.name, role: cur.role || '', rest: raw.trim(), serverId: null, md: null }
}

// Bot ho chuka zaroor nahi hai admin? (Role nahi known = koshish karein sirf)
export function assertCanPost(t) {
    if (t.role && !isAdminRole(t.role)) throw new ChannelError(`Account bot sirf "${t.role.toLowerCase()}" mein Channel *${t.name}*, nahi hai admin/owner, toh nahi sakta hai memposting.\nJadikan number bot admin Channel, phir repeat karein .setch.`)
}

export function explain(err) {
    const m = String((err && (err.message || err)) || 'error nahi known')
    if (err instanceof ChannelError) return m
    if (/not-authorized|forbidden|\b40[13]\b|unauthorized/i.test(m)) return 'Account bot ke paas nahi hai Permission mein Channel ye (zaroori Owner/admin Channel).'
    if (/\b404\b|not-found|item-not-found/i.test(m)) return 'Channel ya Message nahi mila. Check karein link/ID-.'
    if (/time(d)? ?out/i.test(m)) return 'WhatsApp nahi merespons (timeout). Dobara try karein sebentar dobara.'
    return m
}

// ───────── command .setch ─────────
let handler = async (m, { sock, text, prefix, reply }) => {
    const p = prefix || '.'
    const arg = String(text || '').trim()
    const cur = getCurrent()

    if (!arg) {
        return reply(
            `📌 *CHANNEL DESTINATION*\n\n` +
            (cur ? `Naam : ${cur.name}\nID : ${cur.id}\nRole bot : ${cur.role ? cur.role.toLowerCase() : 'nahi known'}` : 'Abhi set nahi hua') +
            `\n\n📖 *METHOD Istemal karein*\n${p}setch <link saluran>\n${p}setch off  (delete karein)\nKe baad wo: ${p}swch, ${p}playch, ${p}chname, wagera\n\n💡 Number bot zaroori hai toh admin/owner Channel taake sakta hai memposting.`
        )
    }
    if (['off', 'delete karein', 'reset'].includes(arg.toLowerCase())) {
        setCurrent(null)
        return reply('Channel default delete kiya gaya.')
    }

    const ref = parseRef(arg)
    if (!ref) return reply(`Wo nahi hai link/ID Channel.\nMisaal: ${p}setch https://whatsapp.com/channel/0029VaXXXXXXXXXX`)
    try {
        const md = await metadata(sock, ref)
        setCurrent({ id: md.id, name: md.name, role: md.role })
        const warn = md.role && !isAdminRole(md.role) ? `\n⚠️ Account bot sirf "${md.role.toLowerCase()}" mein Channel ye. Jadikan admin pehle taake sakta hai memposting.` : ''
        return reply(`✅ Channel default: *${md.name}*\nPengikut: ${md.subs.toLocaleString('id-ID')}${md.role ? `\nRole bot: ${md.role.toLowerCase()}` : ''}${warn}`)
    } catch (err) {
        console.log('[CH] setch:', err.message)
        return reply(`❌ ${explain(err)}`)
    }
}

handler.command = ['setch']
handler.help = ['setch <link saluran> | off']
handler.tags = ['channel']
handler.owner = true

export default handler
