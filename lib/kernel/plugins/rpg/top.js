// cr: Abdul MD
// .top [level|paise|limit|exp|bank] -> Board rank global jo neat
// Alias: .toplevel .topmoney .toplimit .topexp .topbank
import { adapt, rpgStore } from '../../lib/engine/plugins.js'
import { fiturFmt as fmt } from '../../lib/engine/features.js'

const KAT = {
    level: { emoji: '🍓', nama: 'LEVEL', sub: 'exp' },
    money: { emoji: '💹', nama: 'MONEY' },
    limit: { emoji: '🎫', nama: 'LIMIT' },
    exp: { emoji: '✨', nama: 'EXP' },
    bank: { emoji: '🏦', nama: 'BANK' }
}
const MEDAL = ['🥇', '🥈', '🥉']
const angka = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0)

let handler = async (m, { conn, command, args, usedPrefix }) => {
    // .toplevel / .topmoney ... ya .top level
    let kat = command.startsWith('top') && command !== 'top' ? command.slice(3) : (args[0] || '').toLowerCase()
    if (!kat) {
        const daftar = Object.entries(KAT).map(([k, v]) => `${v.emoji} ${usedPrefix}top ${k}`).join('\n')
        return m.reply(`*BOARD Rank*\n\nSelect karein category:\n${daftar}\n\n Misaal: ${usedPrefix}top level`)
    }
    const def = KAT[kat]
    if (!def) return m.reply(`Category *${kat}* nahi maujood hai.\n Options: ${Object.keys(KAT).join(', ')}`)

    const users = Object.entries(rpgStore().users)
        .filter(([, u]) => u && !u.banned)
        .map(([jid, u]) => ({ jid, nama: u.registered && u.name ? u.name : u.name || jid.split('@')[0], nilai: angka(u[kat]), exp: angka(u.exp) }))
        .filter((u) => u.nilai > 0)
        .sort((a, b) => b.nilai - a.nilai || b.exp - a.exp)

    if (!users.length) return m.reply('Abhi nahi maujood hai jo dakhil hon rank.')

    const top = users.slice(0, 10)
    const baris = top.map((u, i) => {
        const nomor = MEDAL[i] || `${String(i + 1).padStart(2, ' ')}.`
        const nama = String(u.nama).replace(/[\r\n]+/g, ' ').slice(0, 18)
        const nilai = kat === 'level' ? `Lv ${fmt(u.nilai)} • ${fmt(u.exp)} exp` : fmt(u.nilai)
        return `${nomor} ${nama}${i === 0 ? ' 👑' : ''}\n      ${def.emoji} ${nilai}`
    })

    const saya = users.findIndex((u) => u.jid === m.sender)
    const posisi = saya >= 0 ? `Peringkatmu: *#${saya + 1}* se ${fmt(users.length)} user` : 'Aapne abhi nahi enter karein Rank, chalein himmmat!'

    await conn.sendMessage(m.chat, {
        text: `${def.emoji} *TOP 10 ${def.nama}* ${def.emoji}\n\n${baris.join('\n')}\n\n${posisi}`
    }, { quoted: m })
}

handler.help = ['top level', 'top money', 'top limit', 'top exp', 'top bank']
handler.tags = ['rpg']
handler.command = ['top', 'toplevel', 'topmoney', 'toplimit', 'topexp', 'topbank']
handler.exp = 0

export default adapt(handler, { category: 'rpg' })
