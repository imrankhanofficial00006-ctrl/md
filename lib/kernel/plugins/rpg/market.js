// cr: Abdul MD
// ───────── market ─────────
// Installed se menu RPG Abdul MD (.market). Use karta hai rpgDb jo tersambung Account mein user Abdul MD
// (coin = paise, bank = bank, exp = exp), toh datanya sama ke sath tamam feature RPG doosra.

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["market"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, text, reply, fmt, saveRpg, prefix } = A
    initRpgUser(sender, pushname)
    const u = rpgDb[sender]
    const mk = global.market // list Market Saved database mein game
    const arg = String(text || '').trim()
    const aksi = (arg.split(/\s+/)[0] || '').toLowerCase()
    const rest = arg.slice(aksi.length).trim()
    const who = (jid) => String(jid).split('@')[0]

    if (!aksi || aksi === 'list') {
        const rows = mk.slice(0, 15).map((e, i) => `${i + 1}. *${e.item}* — ${fmt(e.harga)} 💰 (Seller ${who(e.seller)})`)
        return reply(`🛒 *MARKETPLACE*\n\n${rows.length ? rows.join('\n') : 'Abhi maujood nahi hai Item sold.'}\n\nSell karein: *${prefix}market bechein <item> <qeemat>*\nBuy karein: *${prefix}market khareedein <item>*\nWithdraw karein: *${prefix}market cancel <item>*`)
    }

    if (aksi === 'jual') {
        const mt = rest.match(/^(.+?)\s+(\d+)$/)
        if (!mt) return reply(`Format: *${prefix}market bechein <item> <qeemat>*`)
        const item = mt[1].trim()
        const harga = parseInt(mt[2], 10)
        if (!Number.isInteger(harga) || harga <= 0 || harga > 1e9) return reply('Qeemat ghalat hai.')
        const idx = u.inv.findIndex(i => String(i).toLowerCase() === item.toLowerCase())
        if (idx === -1) return reply(`Aap nahi ke paas hai *${item}* ke liye sold.`)
        const real = u.inv[idx]
        u.inv.splice(idx, 1)
        mk.push({ seller: sender, item: real, harga })
        saveRpg()
        return reply(`✅ Aap selling *${real}* seharga ${fmt(harga)} 💰`)
    }

    if (aksi === 'beli') {
        if (!rest) return reply(`Format: *${prefix}market khareedein <item>*`)
        const list = mk.filter(e => String(e.item).toLowerCase() === rest.toLowerCase() && e.seller !== sender).sort((a, b) => a.harga - b.harga)
        const entry = list[0]
        if (!entry) return reply(`Item *${rest}* nahi Available mein market.`)
        if (u.coin < entry.harga) return reply(`💸 Koinmu nahi sirf. Zaroorat hai ${fmt(entry.harga)}.`)
        const seller = initRpgUser(entry.seller, 'Player')
        u.coin -= entry.harga
        seller.coin += entry.harga
        u.inv.push(entry.item)
        mk.splice(mk.indexOf(entry), 1)
        saveRpg()
        return reply(`🛍️ Aap buying *${entry.item}* se market seharga ${fmt(entry.harga)} 💰`)
    }

    if (aksi === 'batal') {
        const idx = mk.findIndex(e => e.seller === sender && String(e.item).toLowerCase() === rest.toLowerCase())
        if (idx === -1) return reply('Aap nahi ke paas hai Item wo mein market.')
        const [e] = mk.splice(idx, 1)
        u.inv.push(e.item)
        saveRpg()
        return reply(`↩️ *${e.item}* returned ke inventory.`)
    }

    return reply('Command market ghalat hai.')
}, { tags: 'rpg', desc: 'Bechein/khareedein Market mein deliver player' })

// ek command = naam file
export default oneCommand(cmd, 'market')
