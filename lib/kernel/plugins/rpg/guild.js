// cr: Abdul MD
// ───────── guild ─────────
// Installed se menu RPG Abdul MD (.guild). Use karta hai rpgDb jo tersambung Account mein user Abdul MD
// (coin = paise, bank = bank, exp = exp), toh datanya sama ke sath tamam feature RPG doosra.

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["guild"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, rpgGuildDb, saveGuild, saveRpg, text, reply, fmt, botUser, prefix } = A
    initRpgUser(sender, pushname)
    const u = rpgDb[sender]
    const arg = String(text || '').trim()
    const aksi = (arg.split(/\s+/)[0] || '').toLowerCase()
    const name = arg.slice(aksi.length).trim()
    const findKey = (n) => Object.keys(rpgGuildDb).find(k => k.toLowerCase() === String(n).toLowerCase())
    // sambungkan ke status Adventurer Guild Abdul MD (.rpg-guild / .rpg-hunt use karta hai user.guild)
    const markFlat = (on) => { try { const f = botUser(); f.guild = on; if (on && !f.rank) f.rank = 'F' } catch { } }
    const show = (key) => {
        const g = rpgGuildDb[key]
        return `🏰 *${g.name || key}*\n👑 Leader: @${String(g.leader || '-').split('@')[0]}\n👥 Member: ${(g.members || []).length}\n🏦 Kas: ${fmt(g.bank || 0)}`
    }

    if (!arg) {
        if (!u.guild || !rpgGuildDb[u.guild]) return reply(`🏰 Guild: Nahi Joined\nType karein *${prefix}guild banayein <naam>* ya *${prefix}guild join <naam>*`)
        return reply(show(u.guild), { mentions: [rpgGuildDb[u.guild].leader].filter(Boolean) })
    }

    if (aksi === 'buat') {
        if (u.guild) return reply(`❌ Aap ho chuka Joined mein guild *${u.guild}*. Bahir niklein pehle: *${prefix}guild bahir niklein*`)
        if (!/^[a-zA-Z0-9 _-]{3,20}$/.test(name)) return reply('❌ Naam guild 3-20 Character (Letter, number, spasi, _ aur -).')
        if (findKey(name)) return reply('❌ Naam guild wo ho chuka istemal hota hai.')
        rpgGuildDb[name] = { name, leader: sender, officers: [], members: [sender], bank: 0, createdAt: Date.now() }
        u.guild = name
        markFlat(true)
        saveRpg(); saveGuild()
        return reply(`🏰 Aap bana raha guild *${name}*`)
    }

    if (aksi === 'join') {
        if (u.guild) return reply(`❌ Aap ho chuka Joined mein guild *${u.guild}*.`)
        const key = findKey(name)
        if (!key) return reply('❌ Guild nahi mila.')
        const g = rpgGuildDb[key]
        g.members = Array.isArray(g.members) ? g.members : []
        if (!g.members.includes(sender)) g.members.push(sender)
        u.guild = key
        markFlat(true)
        saveRpg(); saveGuild()
        return reply(`🤝 Aap join ho gaya ke guild *${key}*`)
    }

    if (aksi === 'keluar') {
        if (!u.guild) return reply('❌ Aap nahi Joined mein guild kahan pun.')
        const key = u.guild
        const g = rpgGuildDb[key]
        if (g) {
            g.members = (g.members || []).filter(x => x !== sender)
            g.officers = (g.officers || []).filter(x => x !== sender)
            if (g.leader === sender) {
                if (g.members.length) g.leader = g.members[0]
                else delete rpgGuildDb[key]
            }
        }
        u.guild = null
        markFlat(false)
        saveRpg(); saveGuild()
        return reply(`👋 Aap bahir niklein se guild *${key}*.`)
    }

    if (aksi === 'info') {
        const key = name ? findKey(name) : u.guild
        if (!key || !rpgGuildDb[key]) return reply('❌ Guild nahi mila.')
        return reply(show(key), { mentions: [rpgGuildDb[key].leader].filter(Boolean) })
    }

    return reply(`Format ghalat hai. Type karein *${prefix}guild banayein/join/bahir niklein/info <naam>*`)
}, { tags: 'rpg', desc: 'Banayein/join guild' })

// ek command = naam file
export default oneCommand(cmd, 'guild')
