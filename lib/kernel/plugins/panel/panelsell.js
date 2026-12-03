// cr: Abdul MD
// Jualan panel.
//   .1gb .2gb ... .10gb .unli  <username>,<number> banayein Account + server ke liye Buyer (server 1)
//   .srv21gb ... .srv2unli     <username>,<number> sama, server par 2 (config: domain2 wagera)
//   .cadmin / .createadmin     <username>,<number> banayein Account ADMIN panel (PT Panel / Owner Panel / Bot Owner)
//   .cadmin2 / .createadmin2   <username>,<number> banayein Account ADMIN server par 2 (Bot Owner)
// Number Buyer ijazat likha gaya, mein-tag, ya paigham Buyer mein-reply (username sirf sirf).
// Package, domain, apikey, egg, node, Location, aur info Shop configured mein config.js -> global.kpanel
import * as C from '../../lib/panel/core.js'
import * as UI from '../../lib/panel/ui.js'
import { getMeta } from '../../lib/platform/wa.js'
import { pickTargetJid, phoneOf } from '../../lib/core/data.js'
import { recordSale } from '../../lib/panel/log.js'

const { bold: B } = UI

const DEFAULT_KEYS = ['1gb', '2gb', '3gb', '4gb', '5gb', '6gb', '7gb', '8gb', '9gb', '10gb', 'unli']
const keys = C.planKeys().length ? C.planKeys() : DEFAULT_KEYS
const ADMIN_CMDS = ['createadmin', 'cadmin', 'createadmin2', 'cadmin2']
const busy = new Set()

const parseCmd = (cmd) => {
    if (keys.includes(cmd)) return { n: 1, key: cmd }
    if (cmd.startsWith('srv2') && keys.includes(cmd.slice(4))) return { n: 2, key: cmd.slice(4) }
    return null
}
const fail = (title, detail, extra) => [`☾ ${B(title)}`, UI.LINE, detail, ...(extra ? ['', extra] : [])].join('\n')
const noRole = () => `☾ ${B('ACCESS REJECTED')}\nCommand ye sirf *Reseller Panel* upar.\nOwner se rabta karein ke liye ban gaya reseller.`
const BAD_USER = 'Username sirf ijazat Letter, Number, dot, minus, Line neeche (3–32 Character, baghair space ke).'

// "username,number" -> { username, jid }. Baghair koma: Word pehla = username, sisanya = target.
function parseTarget(m, text) {
    const raw = String(text || '').trim()
    const i = raw.indexOf(',')
    let username, rest
    if (i >= 0) {
        username = raw.slice(0, i).trim().split(/\s+/)[0] || ''
        rest = raw.slice(i + 1).trim()
    } else {
        const [first = '', ...others] = raw.split(/\s+/)
        username = first
        rest = others.join(' ')
    }
    return { username, jid: pickTargetJid(m, rest) }
}

function dmText({ kind, username, password, domain, plan, key }) {
    const s = C.store()
    const terms = s.terms.map(t => '• ' + t)
    const head = kind === 'admin' ? 'ACCOUNT ADMIN PANEL AAP' : 'PAKETMU READY HAI'
    const spec = plan ? [`Package : ${C.planTitle(key)}`, `RAM      : ${C.mbLabel(plan.ram)}`, `Disk     : ${C.mbLabel(plan.disk)}`, `CPU      : ${C.cpuLabel(plan.cpu)}`] : []
    return [
        `☾ ${B(head)}`, UI.LINE, `Username : ${username}`, `Password : ${password}`, `Login    : ${domain}`, ...spec, UI.LINE,
        kind === 'admin'
            ? 'Data ye sirf sent 1x. Save karein bilkul theek; agar missing, nahi kar sakte sent repeat.'
            : `Period on ${s.expired} • garansi ${s.garansi}`,
        ...(terms.length ? ['', B('Requirement & Ketentuan'), ...terms] : []),
        '', `Shukriya ho chuka buying mein ${s.name}`,
        ...(s.contact ? [`Contact : ${s.contact}`] : []),
        ...(s.web ? [`Web    : ${s.web}`] : [])
    ].join('\n')
}

const dmButtons = (c, username, password) => [
    UI.copy('Copy karein Password', password, 'copy_pw'),
    UI.copy('Copy karein Username', username, 'copy_user'),
    UI.link('Open karein Panel', c.domain)
]

// JID Destination DM: istemal karein number Phone agar sakta hai read kiya gaya, agar nahi istemal karein jid aslinya
async function dmJid(sock, jid, meta) {
    const phone = await phoneOf(sock, jid, meta)
    return phone ? C.toPN(phone) : jid
}

async function sell(m, ctx, role, { n, key }) {
    const { sock, text, prefix, command, reply } = ctx
    if (!role) return reply(noRole())
    if ((global.kpanel || {}).onlyGroup !== false && !m.isGroup) return reply(global.mess.group)

    const { username, jid } = parseTarget(m, text)
    if (!username) return reply(`☾ ${B('FORMAT')}\n${prefix}${command} username,number\nExample : ${prefix}${command} budi,628123456789\n\nYa reply paigham Buyer phir type karein: ${prefix}${command} budi`)
    if (!C.validUser(username)) return reply(BAD_USER)
    if (!jid) return reply('Buyer abhi nahi clear. Likhein nomornya, tag orangnya, ya reply pesannya.')
    const c = C.cfg(n)
    if (!c.ready) return reply(C.notReadyMsg(n))
    const plan = C.planOf(key)
    if (!plan) return reply('Package nahi mila mein config.')

    const lock = n + ':' + username.toLowerCase()
    if (busy.has(lock)) return reply('Order ke sath username wo process ho raha hai.')
    busy.add(lock)
    try {
        const meta = m.isGroup ? await getMeta(sock, m.chat).catch(() => null) : null
        const buyerNum = await C.numberOf(sock, jid, meta)
        const sellerNum = await C.numberOf(sock, m.sender, meta).catch(() => '')
        const base = {
            type: 'plan', server: n, key, plan, seller: sellerNum ? C.toPN(sellerNum) : m.sender, sellerRole: role,
            buyer: C.toPN(buyerNum), buyerNum, chat: m.chat, username
        }
        const a = await UI.anim(sock, m, `ORDER PANEL ${C.planTitle(key)}${n === 2 ? ' • SERVER 2' : ''}`,
            ['Menghubungi panel', 'Create kar raha hai Account Buyer', 'Installing server', 'Send kar raha hai Package ke Buyer', 'Menyelesaikan pesanan'], `Buyer : +${buyerNum}`)

        const ping = await C.call(c, 'app', 'GET', '/api/application/users', null, { per_page: 1 })
        if (!ping.ok) { recordSale({ ...base, status: 'failed', stage: 'ping', error: C.why(ping) }); return a.fail(fail('PANEL NAHI KAR SAKTE CONTACTED', C.why(ping), 'Check karein domain, PLTA, aur Connection mein config.js')) }
        await a.step(1)

        const u = await C.createUser(c, { username })
        if (!u.ok) { recordSale({ ...base, status: 'failed', stage: 'createUser', error: u.error }); return a.fail(fail('FAILED! CREATE NAHI HO SAKA ACCOUNT', u.error, 'Abhi maujood nahi hai jo created. Try karein username doosra.')) }
        await a.step(2)

        const sv = await C.createServer(c, { name: username, userId: u.user.id, plan })
        if (!sv.ok) {
            await C.deleteUser(c, u.user.id)
            recordSale({ ...base, status: 'failed', stage: 'createServer', error: sv.error })
            return a.fail(fail('FAILED INSTALLING SERVER', sv.error, 'Account jo sempat created ho chuka deleted automatic. Safe repeated.'))
        }
        await a.step(3)

        const st = C.store()
        let card = null
        try {
            card = await UI.planCard({
                store: st.name, title: `PACKAGE ${C.planTitle(key)}`, plan,
                labels: { ram: C.mbLabel(plan.ram), disk: C.mbLabel(plan.disk), cpu: C.cpuLabel(plan.cpu) },
                username, status: 'ACTIVE', expired: st.expired, garansi: st.garansi, line: st.web || st.contact || ''
            })
        } catch (e) { console.error('[ PANEL ] Card Package nakaam:', e.message) }

        const body = dmText({ kind: 'plan', username, password: u.password, domain: c.domain, plan, key })
        const sent = await UI.deliver(sock, await dmJid(sock, jid, meta), { image: card, body, footer: st.name, buttons: dmButtons(c, username, u.password) })
        await a.step(4)

        const s = sv.server
        recordSale({ ...base, user: u.user, srv: s, status: 'done', dm: !!sent })
        await a.done([
            `☾ ${B('ORDER COMPLETE')}`, UI.LINE,
            `Package : ${C.planTitle(key)}${n === 2 ? ' (server 2)' : ''}`, `Buyer : +${buyerNum}`,
            `Account : ${u.user.username} (ID ${u.user.id})`, `Server  : ID ${s.id}`,
            `RAM     : ${C.mbLabel(s.limits.memory)}`, `Disk    : ${C.mbLabel(s.limits.disk)}`, `CPU     : ${C.cpuLabel(s.limits.cpu)}`, UI.LINE,
            sent ? 'Data login ho chuka sent chat mein Private Buyer.' : 'DM ke pembeli gagal. Data login dikirim ke chat pribadimu, teruskan manual.'
        ].join('\n'))
        if (!sent) await sock.sendMessage(m.sender, { text: body }).catch(() => {})
    } finally { busy.delete(lock) }
}

async function makeAdmin(m, ctx, role, n) {
    const { sock, text, prefix, command, reply } = ctx
    const allowed = n === 2 ? role === 'bot' : ['bot', 'pt', 'owner'].includes(role)
    if (!allowed) return reply(`☾ ${B('ACCESS REJECTED')}\n${n === 2 ? 'Sirf Bot Owner.' : 'Sirf PT Panel, Owner Panel, ya Bot Owner.'}`)
    if ((global.kpanel || {}).onlyGroup !== false && !m.isGroup) return reply(global.mess.group)

    const { username, jid } = parseTarget(m, text)
    if (!username) return reply(`☾ ${B('FORMAT')}\n${prefix}${command} username,number\nExample : ${prefix}${command} budi,@tag`)
    if (!C.validUser(username)) return reply(BAD_USER)
    if (!jid) return reply('Receiver abhi nahi clear. Likhein nomornya, tag orangnya, ya reply pesannya.')
    const c = C.cfg(n)
    if (!c.ready) return reply(C.notReadyMsg(n))

    const lock = 'adm' + n + ':' + username.toLowerCase()
    if (busy.has(lock)) return reply('Request ke sath username wo process ho raha hai.')
    busy.add(lock)
    try {
        const meta = m.isGroup ? await getMeta(sock, m.chat).catch(() => null) : null
        const num = await C.numberOf(sock, jid, meta)
        const sellerNum = await C.numberOf(sock, m.sender, meta).catch(() => '')
        const base = {
            type: 'admin', server: n, key: 'admin', seller: sellerNum ? C.toPN(sellerNum) : m.sender, sellerRole: role,
            buyer: C.toPN(num), buyerNum: num, chat: m.chat, username
        }
        const a = await UI.anim(sock, m, `ACCOUNT ADMIN PANEL${n === 2 ? ' • SERVER 2' : ''}`,
            ['Menghubungi panel', 'Create kar raha hai Account admin', 'Mengirim data ke penerima'], `Receiver : +${num}`)

        const ping = await C.call(c, 'app', 'GET', '/api/application/users', null, { per_page: 1 })
        if (!ping.ok) { recordSale({ ...base, status: 'failed', stage: 'ping', error: C.why(ping) }); return a.fail(fail('PANEL NAHI KAR SAKTE CONTACTED', C.why(ping), 'Check karein domain, PLTA, aur Connection mein config.js')) }
        await a.step(1)

        const u = await C.createUser(c, { username, admin: true })
        if (!u.ok) { recordSale({ ...base, status: 'failed', stage: 'createUser', error: u.error }); return a.fail(fail('FAILED! CREATE NAHI HO SAKA ADMIN', u.error)) }
        await a.step(2)

        const st = C.store()
        const body = dmText({ kind: 'admin', username, password: u.password, domain: c.domain })
        const sent = await UI.deliver(sock, await dmJid(sock, jid, meta), { body, footer: st.name, buttons: dmButtons(c, username, u.password) })
        recordSale({ ...base, user: u.user, status: 'done', dm: !!sent })
        await a.done([
            `☾ ${B('ADMIN PANEL DITERBITKAN')}`, UI.LINE, `ID       : ${u.user.id}`, `UUID     : ${u.user.uuid}`,
            `Username : ${u.user.username}`, `Email    : ${u.user.email}`, `Admin    : ${u.user.root_admin ? 'ya' : 'nahi'}`,
            `Banaya gaya   : ${u.user.created_at}`, `Login    : ${c.domain}`, UI.LINE,
            sent ? 'Data login ho chuka sent chat mein Private Receiver.' : 'DM ke penerima gagal. Data login dikirim ke chat pribadimu, teruskan manual.'
        ].join('\n'))
        if (!sent) await sock.sendMessage(m.sender, { text: body }).catch(() => {})
    } finally { busy.delete(lock) }
}

let handler = async (m, ctx) => {
    const { sock, command, isOwner } = ctx
    const meta = m.isGroup ? await getMeta(sock, m.chat).catch(() => null) : null
    const role = await C.roleOf(sock, m.sender, isOwner, meta)
    if (ADMIN_CMDS.includes(command)) return makeAdmin(m, ctx, role, command.endsWith('2') ? 2 : 1)
    const pc = parseCmd(command)
    if (pc) return sell(m, ctx, role, pc)
}

handler.command = ['panelsell', 'srv2']
handler.as = 'srv2'
handler.help = ['createadmin']
handler.tags = ['panel']

export default handler
