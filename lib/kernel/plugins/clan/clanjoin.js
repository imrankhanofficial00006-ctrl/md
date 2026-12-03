// cr: Abdul MD
import { rpgPlugin } from '../../lib/rpg/bridge.js'
import { getDatabase } from '../../lib/rpg/bridge.js'
const pluginConfig = {
    name: 'clanjoin',
    alias: [],
    category: 'clan',
    description: 'Join karein ke clan',
    usage: '.clanjoin <clan_id>',
    example: '.clanjoin clan_123456',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 0,
    isEnabled: true
}

const MAX_MEMBERS = 50

async function handler(m) {
    const db = getDatabase()
    const user = db.getUser(m.sender)
    const clanId = m.text?.trim()

    if (!clanId) {
        return m.reply(
            `🏰 *JOIN CLAN*\n\n` +
            `Daalein ID clan!\n\n` +
            `Misaal: *.clanjoin clan_123456*\n` +
            `Check karein ID: *.clanleaderboard*`
        )
    }

    if (user.clanId) {
        return m.reply(`❌ Aap ho chuka ke paas hai clan\nExit pehle: *.clanleave*`)
    }

    if (!db.db.data.clans) db.db.data.clans = {}

    const clan = db.db.data.clans[clanId]
        || Object.values(db.db.data.clans).find(c => c.name.toLowerCase() === clanId.toLowerCase())
        || Object.values(db.db.data.clans).find(c => c.id.toLowerCase() === clanId.toLowerCase())
    if (!clan) return m.reply(`❌ Clan nahi mila`)
    if (!clan.isOpen) return m.reply(`❌ *${clan.name}* ho raha Closed`)
    if (clan.members.length >= MAX_MEMBERS) return m.reply(`❌ *${clan.name}* ho chuka bhara hua (${MAX_MEMBERS}/${MAX_MEMBERS})`)

    clan.members.push(m.sender)
    db.setUser(m.sender, { clanId: clan.id })
    db.save()

    const emblem = clan.emblem || '🏰'

    await m.reply(
        `${emblem} *WELCOME!*\n\n` +
        `@${m.sender.split('@')[0]} join ho gaya ke *${clan.name}*\n\n` +
        `Leader: @${clan.leader.split('@')[0]}\n` +
        `Members: ${clan.members.length}/${MAX_MEMBERS}\n\n` +
        `Dekhein info: *.claninfo*`,
        { mentions: [m.sender, clan.leader] }
    )
}

export default rpgPlugin(pluginConfig, handler, { tag: 'clan' });
