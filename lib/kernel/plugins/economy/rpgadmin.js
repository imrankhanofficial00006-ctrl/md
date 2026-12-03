// cr: Abdul MD
// Kelola limit & paise RPG (sirf owner).
//   .addlimit @user 10     add karein        .addmoney @user 5k
//   .dellimit @user 5 kam karein .delmoney @user 1m
//   .setlimit @user 50 set seedha .setmoney @user 100000
//   .resetlimit @user      limit -> 20   .resetmoney @user     paise -> 0
// Target: tag, reply paigham, ya number (628xxx). Baghair target = diri khud (add/del/set).
// Amount ijazat istemal karein singkatan: 5k = 5.000, 2m = 2.000.000, 1b = 1.000.000.000, 1t = 1 triliun.
// Reset sab user: .resetlimit all ya   |   .resetmoney all ya
import { saveDB, isLidJid } from '../../lib/core/system.js'
import { digits, userOf } from '../../lib/core/data.js'
import { rpgStore, toPN, makeDefaultUser } from '../../lib/engine/plugins.js'

const MAX = 1e15
const FIELDS = {
    limit: { label: 'Limit', icon: '🎫', reset: 20 },
    money: { label: 'Money', icon: '💹', reset: 0 }
}
const VERB = { add: 'added', del: 'kam kiya gaya', set: 'configured', reset: 'direset' }
const SUFFIX = { k: 1e3, m: 1e6, b: 1e9, t: 1e12 }
const fmt = (n) => Math.floor(Number(n) || 0).toLocaleString('id-ID')

function parseAmount(tok) {
    const s = String(tok || '').trim().toLowerCase().replace(/^\+/, '')
    const mm = s.match(/^(\d+(?:[.,]\d+)*)([kmbt])?$/)
    if (!mm) return null
    const value = mm[2]
        ? parseFloat(mm[1].replace(',', '.')) * SUFFIX[mm[2]] // 1,5m / 1.5m
        : Number(mm[1].replace(/[.,]/g, ''))                  // 1.000 / 1,000 = hazar
    if (!Number.isFinite(value) || value < 0 || value > MAX) return null
    return Math.floor(value)
}

let handler = async (m, { sock, text, command, prefix, reply }) => {
    const [, op, field] = command.match(/^(add|del|set|reset)(limit|money)$/) || []
    if (!op) return
    const f = FIELDS[field]

    const tokens = String(text || '').split(/\s+/).filter(Boolean)
    const rest = tokens.filter(t => !t.startsWith('@'))
    let mentionJid = m.mentionedJid?.[0] || m.quoted?.sender || null
    let phoneJid = null
    let all = false

    if (!mentionJid && rest.length) {
        const first = rest[0]
        if (op === 'reset' && /^(all|semua)$/i.test(first)) {
            all = true
            rest.shift()
        } else if (/^\+?\d{9,15}$/.test(first) && (op === 'reset' || rest.length >= 2)) {
            // number Phone sirf recognized agar maujood hai Amount sesudahnya, taake "1000000000" nahi dikira number
            phoneJid = `${digits(first).replace(/^0/, '62')}@s.whatsapp.net`
            rest.shift()
        }
    }

    // ─── reset sab user ───
    if (all) {
        if (!rest.some(t => /^(ya|yes|y)$/i.test(t))) {
            return reply(`⚠️ Ye hoga me-reset ${f.label.toLowerCase()} *sab* user RPG ban gaya ${fmt(f.reset)}.\nType karein: *${prefix}${command} all ya*`)
        }
        const users = Object.values(rpgStore().users)
        for (const u of users) u[field] = f.reset
        saveDB(global.kdb)
        return reply(`${f.icon} *${f.label} direset*\n\n${fmt(users.length)} user returned ke ${fmt(f.reset)}.`)
    }

    // ─── target & Amount ───
    const target = mentionJid || phoneJid || (op === 'reset' ? null : m.sender)
    if (!target) {
        return reply(`Misaal:\n${prefix}${command} @user\n${prefix}${command} 628xxx\n${prefix}${command} all ya  (sab user)`)
    }

    let amount = 0
    if (op !== 'reset') {
        amount = rest.map(parseAmount).reverse().find(v => v !== null) // lein number AAKHRI (naam tag ijazat mengandung number)
        if (amount === undefined || (amount === 0 && op !== 'set')) {
            return reply(`Amount ${f.label.toLowerCase()} ghalat hai.\n\nMisaal:\n${prefix}${command} @user 100\n${prefix}${command} 628xxx 5k\n${prefix}${command} 1000 (diri khud)\n\nSingkatan: k = thousand, m = million, b = miliar, t = triliun`)
        }
    }

    const pn = await toPN(sock, target)
    if (isLidJid(pn)) return reply('Number user nahi sakta hai recognized (ID tersembunyi). Istemal karein number teleponnya: .' + command + ' 628xxx Amount')

    const users = rpgStore().users
    const user = users[pn] ||= makeDefaultUser(userOf(pn))
    if (!Number.isFinite(Number(user[field]))) user[field] = f.reset

    const before = Number(user[field])
    let after
    if (op === 'add') after = Math.min(MAX, before + amount)
    else if (op === 'del') after = Math.max(0, before - amount)
    else if (op === 'set') after = amount
    else after = f.reset
    user[field] = after
    saveDB(global.kdb)

    const mention = mentionJid || pn
    const diff = op === 'add' || op === 'del' ? `\nAmount : ${fmt(amount)}` : ''
    return reply(
        `${f.icon} *${f.label} ${VERB[op]}*\n\n` +
        `User     : @${userOf(mention)}${diff}\n` +
        `Pehle  : ${fmt(before)}\n` +
        `Baad : ${fmt(after)}`,
        { mentions: [mention] }
    )
}

handler.command = [
  'rpgadmin', 'addlimit', 'addmoney', 'dellimit', 'delmoney', 'resetlimit', 'resetmoney', 'setlimit',
  'setmoney'
]
handler.as = 'addlimit'
handler.help = ['rpgadmin addlimit <user> <jumlah>', 'rpgadmin dellimit <user> <jumlah>', 'rpgadmin setlimit <user> <jumlah>', 'rpgadmin resetlimit <user|all>', 'rpgadmin addmoney <user> <jumlah>', 'rpgadmin delmoney <user> <jumlah>', 'rpgadmin setmoney <user> <jumlah>', 'rpgadmin resetmoney <user|all>']
handler.tags = ['economy']
handler.owner = true

export default handler
