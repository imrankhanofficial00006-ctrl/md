// cr: Abdul MD
// Marketplace deliver user. Qawaneen (pajak, limit listing, item jo ijazat) maujood hai mein config.js -> marketplace
//   .market [hal]            dekhein listing
//   .mjual item Amount bechne ki qeemat (qeemat per item)
//   .mbeli id [Amount] khareedein
//   .mtarik id withdraw karein listing khud
//   .mku                     listing milikmu
import { adapt } from '../../lib/engine/plugins.js'
import { fiturCfg, fiturFmt, prefixOf, marketList, marketJual, marketBeli, marketTarik, startFitur } from '../../lib/engine/features.js'

startFitur()

const PER_HAL = 10

let handler = async (m, { conn, args, command }) => {
    const c = fiturCfg().marketplace
    if (!c.on) return m.reply('Marketplace ho raha turned OFF.')
    const p = prefixOf()
    const cmd = command.toLowerCase()

    if (cmd === 'mjual') {
        if (args.length < 3) return m.reply(`Misaal: ${p}mjual potion 5 6000\n(bechein 5 potion, qeemat 6000 per item)\nPajak Sale: ${c.pajakPersen}%`)
        const r = marketJual(m.sender, args[0], args[1], args[2])
        if (!r.ok) return m.reply(`❌ ${r.msg}`)
        return m.reply(`✅ Listing #${r.id} banaya gaya.\nBuyer sakta hai membelinya ke sath ${p}mbeli ${r.id}\nWithdraw karein wapis: ${p}mtarik ${r.id}`)
    }

    if (cmd === 'mbeli') {
        if (!args[0]) return m.reply(`Misaal: ${p}mbeli 3 2`)
        const r = marketBeli(m.sender, args[0], args[1])
        if (!r.ok) return m.reply(`❌ ${r.msg}`)
        await m.reply(`🛒 *PURCHASE Kamyab*\n\n📦 ${r.item} x${fiturFmt(r.qty)}\n💰 Total : ${fiturFmt(r.total)}`)
        conn.sendMessage(m.chat, { text: `💰 @${r.seller.split('@')[0]} barangmu *${r.item} x${fiturFmt(r.qty)}* terjual! Aap received ${fiturFmt(r.terima)} (pajak ${fiturFmt(r.pajak)}).`, mentions: [r.seller] }).catch(() => null)
        return
    }

    if (cmd === 'mtarik') {
        if (!args[0]) return m.reply(`Misaal: ${p}mtarik 3`)
        const r = marketTarik(m.sender, args[0])
        if (!r.ok) return m.reply(`❌ ${r.msg}`)
        return m.reply(`↩️ Listing withdrawn. ${r.item} x${fiturFmt(r.qty)} returned ke inventory.`)
    }

    const all = marketList()
    const list = cmd === 'mku' ? all.filter(l => l.seller === m.sender) : all
    if (!list.length) return m.reply(cmd === 'mku' ? 'Aap nahi ke paas hai listing Active.' : `Marketplace abhi bhi khali.\nSell karein Item: ${p}mjual item Amount qeemat`)

    const page = Math.max(1, parseInt(args[0]) || 1)
    const max = Math.ceil(list.length / PER_HAL)
    const rows = [...list].sort((a, b) => b.at - a.at).slice((page - 1) * PER_HAL, page * PER_HAL)
    const mentions = rows.map(l => l.seller)
    const text = [
        `🏪 *${(global.namebot || 'BOT').toUpperCase()} MARKETPLACE*${cmd === 'mku' ? ' — listing aap' : ''}`,
        `Page ${page}/${max} • pajak ${c.pajakPersen}%`, '',
        ...rows.map(l => `#${l.id} • *${l.item}* x${fiturFmt(l.qty)}\n   💰 ${fiturFmt(l.harga)}/item • @${l.seller.split('@')[0]}`),
        '', `Khareedein: ${p}mbeli <id> [Amount]`
    ].join('\n')
    return conn.sendMessage(m.chat, { text, mentions }, { quoted: m })
}

handler.help = ['rpg-market market', 'rpg-market mjual', 'rpg-market mbeli', 'rpg-market mtarik', 'rpg-market mku']
handler.tags = ['rpg']
handler.command = ['rpg-market', 'market', 'Market', 'mjual', 'mbeli', 'mtarik', 'mku']
handler.as = 'market'
handler.group = true

export default adapt(handler, { category: 'rpg' })
