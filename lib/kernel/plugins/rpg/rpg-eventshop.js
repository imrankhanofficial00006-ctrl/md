// cr: Abdul MD
// .eventshop -> event jo ho raha on (Discount .khareedein + Item sirf)
// .eventbuy <id> [Amount] -> khareedein Item event
// Sab event configured mein config.js -> global.feature.eventShop
import { adapt } from '../../lib/engine/plugins.js'
import { fiturCfg, activeEvents, eventBarang, eventBeli, fiturFmt, prefixOf, startFitur } from '../../lib/engine/features.js'

startFitur()

let handler = async (m, { conn, args, command }) => {
    const c = fiturCfg().eventShop
    if (!c.on) return m.reply('Shop event ho raha turned OFF.')
    const p = prefixOf()

    if (/^eventbuy$/i.test(command)) {
        if (!args[0]) return m.reply(`Misaal: ${p}eventbuy paketevent 2\nDekhein list: ${p}eventshop`)
        const r = eventBeli(m.sender, args[0], parseInt(args[1]) || 1)
        if (!r.ok) return m.reply(`❌ ${r.msg}`)
        return m.reply(`🎉 *PURCHASE EVENT Kamyab*\n\n📦 ${r.nama}\n💰 Total : ${fiturFmt(r.total)}\n🎁 Mila : ${r.got.join(', ') || '-'}`)
    }

    const ev = activeEvents()
    if (!ev.length) return m.reply('Abhi nahi maujood hai event shop jo on abhi.')
    const lines = [`🎉 *${(global.namebot || 'BOT').toUpperCase()} EVENT SHOP* 🎉`, '']
    for (const e of ev) {
        lines.push(`✦ *${e.nama}*`)
        if (e.diskon) lines.push(`🏷️ Discount ${e.diskon}% ke liye ${e.item === 'semua' ? 'tamam item' : (e.item || []).join(', ')} (${p}buy)`)
        if (e.selesai) lines.push(`⏰ Pahunch gaya ${e.selesai}`)
        if (Array.isArray(e.hari) && e.hari.length) lines.push(`📅 Har ${e.hari.join(', ')}`)
        lines.push('')
    }
    const barang = eventBarang()
    if (barang.length) {
        lines.push('🛒 *ITEM SIRF*')
        for (const x of barang) {
            lines.push(`• *${x.id}* — ${x.b.nama || x.id}\n   💰 ${fiturFmt(x.b.harga)} | Stock ${x.sisa === Infinity ? '∞' : x.sisa}${x.b.batasPerUser > 0 ? ` | max ${x.b.batasPerUser}/orang` : ''}\n   🎁 ${Object.entries(x.b.beri || {}).map(([k, v]) => `${k} x${v}`).join(', ')}`)
        }
        lines.push('', `Khareedein: ${p}eventbuy <id> [Amount]`)
    }
    return conn.sendMessage(m.chat, { text: lines.join('\n').trim() }, { quoted: m })
}

handler.help = ['rpg-eventshop eventshop', 'rpg-eventshop eventbuy']
handler.tags = ['rpg']
handler.command = ['rpg-eventshop', 'eventshop', 'eventbuy']
handler.as = 'eventshop'

export default adapt(handler, { category: 'rpg' })
