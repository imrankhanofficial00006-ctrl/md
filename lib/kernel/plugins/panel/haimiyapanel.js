// cr: Abdul MD
// Door bunyadi jualan panel.
//   .Abdul MD Animation pembuka -> Card dasbor (Role, status server, capacity) + menu Button
//   .Abdul MD skip seedha dasbor .Abdul MD status check karein server sirf
//   .Abdul MD Method Method order .Abdul MD Package list Package
//   .ramlist list Package .tutorial tutorial running bot mein panel
// Sab settings (domain, apikey, Package, Shop) maujood hai mein config.js -> global.kpanel
import * as C from '../../lib/panel/core.js'
import * as UI from '../../lib/panel/ui.js'
import { getMeta } from '../../lib/platform/wa.js'
import { hasPurchased } from '../../lib/panel/log.js'

const { bold: B, cut } = UI

function planLines() {
    const keys = C.planKeys()
    const w = Math.max(...keys.map(k => C.planTitle(k).length), 5)
    const row = (a, b, c, d) => `${a.padEnd(w)}  ${b.padEnd(9)} ${c.padEnd(9)} ${d}`
    return [
        row('PACKAGE', 'RAM', 'DISK', 'CPU'),
        ...keys.map(k => { const p = C.planOf(k); return row(C.planTitle(k), C.mbLabel(p.ram), C.mbLabel(p.disk), C.cpuLabel(p.cpu)) })
    ]
}

function paketText(prefix) {
    const keys = C.planKeys()
    const ex = keys[1] || keys[0] || '1gb'
    return [
        `☾ ${B('LIST PACKAGE PANEL')}`, UI.LINE, UI.mono(planLines()), UI.LINE,
        `${B('Server 1')}  ${prefix}${ex} username,number`,
        ...(C.cfg(2).ready ? [`${B('Server 2')}  ${prefix}srv2${ex} username,number`] : []),
        `Example : ${prefix}${ex} budi,628123456789`, '',
        `Admin panel : ${prefix}cadmin username,number`
    ].join('\n')
}

function caraText(prefix, bought = false) {
    const s = C.store()
    const ex = C.planKeys()[1] || '2gb'
    return [
        `☾ ${B('METHOD ORDER PANEL')}`, UI.LINE,
        '1. Make sure karein aap Registered ke taur par Seller (Reseller Panel upar).',
        `2. Type karein: ${prefix}${ex} username,number Buyer`,
        '3. Bot menyiapkan Account + server, phir send kar raha hai data login chat mein Private Buyer Complete ke sath Button copy karein.',
        '4. Summary Order (baghair password) appeared chat mein jagah aap memesan.', UI.LINE,
        // garansi sirf show kiya gaya ke liye jo ho chuka kabhi buying
        bought ? `Period on ${s.expired} • garansi ${s.garansi}` : `Period on ${s.expired}`,
        'Mau jadi reseller? Hubungi owner.'
    ].join('\n')
}

const tutorialText = (who) => [
    `☾ ${B('TUTORIAL RUNNING BOT MEIN PANEL')}`, UI.LINE,
    `Salam @${who}`, '',
    `1. ${B('Version Node')} : Min v22 (check karein Menu mein Startup).`,
    `2. ${B('Upload')} : upload karein file bot .zip Menu par Files, click karein right phir Unarchive.`,
    `3. ${B('Install')} : kholein Console, type karein: npm install`,
    `4. ${B('Run karein')} : type karein: npm start`,
    `5. ${B('Sambungkan')} : daalein number HP console mein, intezar karein code pairing, phir daalein mein WhatsApp (Device Tertaut > Tautkan ke sath number Phone).`, '',
    B('Settings owner'),
    '1. Open karein config.js, change karein global.owners ke nomormu (628xxx).',
    '2. Mandatory Restart se panel ke baad change config.', UI.LINE
].join('\n')

async function statusLines(c, n) {
    if (!c.ready) return [`Server ${n} : abhi nahi configured mein config.js`]
    const o = await C.overview(c)
    if (!o.online) return [`Server ${n}  : OFFLINE`, `Wajah : ${o.error}`]
    const cap = o.node?.memory
        ? `${Math.round((o.node.memAlloc || 0) / o.node.memory * 100)}% RAM • ${o.node.disk ? Math.round((o.node.diskAlloc || 0) / o.node.disk * 100) : '?'}% disk`
        : 'available nahi hai'
    return [`Server ${n}  : ONLINE • ${o.ms} ms`, `Account : ${o.users} user • ${o.servers} server`, `Used : ${cap}`]
}

// Animation pembuka -> nateeja summary ke liye Card
async function opening(sock, m, who, role) {
    const a = await UI.anim(sock, m, 'PANEL OPEN', ['Membuka pintu panel', 'Checking peranmu', 'Contacting server panel', 'Menghitung persediaan paket'], `Khush aamdeed, ${String(who).slice(0, 18)}`)
    await UI.sleep(500); await a.step(1)
    await UI.sleep(400); await a.step(2)
    const c = C.cfg(1)
    let ov = null
    if (c.ready) { try { ov = await C.overview(c) } catch {} }
    await a.step(3)
    await UI.sleep(400)
    await a.done([`☾ ${B('PANEL READY')}`, UI.LINE, `Role : ${role}`, `Server: ${ov ? (ov.online ? 'online' : 'offline') : 'abhi set nahi hua'}`].join('\n'))
    await UI.sleep(700)
    try { await a.remove() } catch {}
    return ov
}

async function dashboard(sock, m, prefix, who, role, ov, roleKey) {
    const st = C.store()
    const c = C.cfg(1)
    if (!ov && c.ready) { try { ov = await C.overview(c) } catch {} }
    const rank = C.rankOf(roleKey)
    const isBot = roleKey === 'bot'
    const keys = C.planKeys()

    const body = [
        `☾ ${B(st.name)}`, UI.LINE,
        `Role : ${role}`,
        `Server  : ${!c.ready ? 'abhi set nahi hua (config.js)' : ov?.online ? `online • ${ov.ms} ms` : 'offline'}`,
        ...(ov?.online ? [`Account : ${ov.users} user • ${ov.servers} server`] : []),
        `Package : ${keys.map(C.planTitle).join(' ')}`, UI.LINE,
        rank >= 1 ? 'Select karein menu ke zariye Button neeche.' : 'Kamu belum terdaftar sebagai penjual. Hubungi owner untuk menjadi reseller.'
    ].join('\n')

    let image = null
    try {
        image = await UI.dashCard({ store: st.name, role, name: who, online: !!ov?.online, ms: ov?.ms, users: ov?.users, servers: ov?.servers, node: ov?.node, plans: keys.map(C.planTitle).join('  ') })
    } catch (e) { console.error('[ PANEL ] Card dasbor nakaam:', e.message) }

    const row = (title, desc, id) => ({ header: '', title: cut(title, 24), description: cut(desc, 72), id })
    const sections = [{ title: 'Jualan', rows: [
        row('List Package', 'Spesifikasi RAM, disk, CPU', `${prefix}ramlist`),
        row('Method Order', 'Step selling panel', `${prefix}Abdul MD Method`),
        row('Tutorial Run Bot', 'Running bot mein panel', `${prefix}tutorial`)
    ] }]
    if (rank >= 2) sections.push({ title: 'Seller', rows: [row('List Seller', 'Reseller, admin, PT, owner panel', `${prefix}listseller`)] })
    if (isBot) sections.push({ title: 'Kelola Panel', rows: [
        row('List User', 'User di panel', `${prefix}listusr`),
        row('List Server', 'Server + status', `${prefix}listsrv`),
        row('List Admin', 'Account admin', `${prefix}listadm`)
    ] })
    sections.push({ title: 'Info', rows: [row('Status Server', 'Latensi, Account, capacity', `${prefix}Abdul MD status`)] })

    const buttons = [
        UI.select('Open karein Menu Panel', sections),
        UI.qr('Load karein Repeat', `${prefix}Abdul MD skip`),
        ...(st.web ? [UI.link('Website', st.web)] : [])
    ]
    return UI.deliver(sock, m.chat, { image, body, footer: st.name, buttons, quoted: m })
}

let handler = async (m, { sock, text, prefix, command, reply, isOwner }) => {
    const sub = String(text || '').trim().split(/\s+/)[0].toLowerCase()

    if (command === 'ramlist') return reply(paketText(prefix))
    if (command === 'tutorial') {
        const num = await C.numberOf(sock, m.sender)
        return sock.sendMessage(m.chat, { text: tutorialText(num), mentions: [m.sender] }, { quoted: m })
    }
    if (sub === 'paket') return reply(paketText(prefix))
    if (sub === 'cara') {
        const num = await C.numberOf(sock, m.sender).catch(() => '')
        return reply(caraText(prefix, hasPurchased(num, m.sender)))
    }

    const meta = m.isGroup ? await getMeta(sock, m.chat).catch(() => null) : null
    const roleKey = await C.roleOf(sock, m.sender, isOwner, meta)

    if (sub === 'status') {
        if (!roleKey) return reply('Status server sirf ke liye Seller panel.')
        const lines = [...await statusLines(C.cfg(1), 1)]
        if (C.cfg(2).domain) lines.push('', ...await statusLines(C.cfg(2), 2))
        return reply([`☾ ${B('STATUS SERVER')}`, UI.LINE, ...lines].join('\n'))
    }

    const role = C.roleName(roleKey)
    const who = m.pushName && m.pushName !== 'no name' ? m.pushName : 'Guest'
    let ov = null
    if (!['skip', 'menu', 'refresh'].includes(sub)) ov = await opening(sock, m, who, role)
    return dashboard(sock, m, prefix, who, role, ov, roleKey)
}

handler.command = ['Abdul MD', 'kpanel', 'panelmenu', 'ramlist', 'tutorial']
handler.help = ['Abdul MD', 'Abdul MD ramlist', 'Abdul MD tutorial']
handler.tags = ['panel']

export default handler
