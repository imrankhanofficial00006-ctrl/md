// cr: Abdul MD
import { rpgPlugin } from '../../lib/rpg/bridge.js'
import { getDatabase } from '../../lib/rpg/bridge.js'
const pluginConfig = {
    name: 'claninvite',
    alias: [],
    category: 'clan',
    description: 'Invite & seedha add karein user ke clan',
    usage: '.claninvite @user',
    example: '.claninvite @user',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 0,
    isEnabled: true
}

async function handler(m) {
    const db = getDatabase()
    const user = db.getUser(m.sender)

    if (!user?.clanId) return m.reply(`❌ Aap abhi nahi ke paas hai clan`)
    if (!db.db.data.clans) db.db.data.clans = {}

    const clan = db.db.data.clans[user.clanId]
    if (!clan) return m.reply(`❌ Clan nahi mila`)

    const target = m.mentionedJid?.[0] || m.quoted?.sender
    if (!target) {
        return m.reply(
            `📨 *CLAN INVITE*\n\n` +
            `Tag ya reply user jo chahte hain invited\n\n` +
            `Misaal: *.claninvite @user*`
        )
    }

    if (target === m.sender) return m.reply(`❌ Nahi sakta hai invite diri khud`)

    const targetUser = db.getUser(target)
    if (targetUser?.clanId) return m.reply(`❌ User wo ho chuka ke paas hai clan`)
    if (clan.members.length >= 50) return m.reply(`❌ Clan ho chuka bhara hua (50/50)`)

    clan.members.push(target)
    db.setUser(target, { clanId: user.clanId })
    db.save()

    const emblem = clan.emblem || '🏰'

    await m.reply(
        `${emblem} *INVITED!*\n\n` +
        `@${target.split('@')[0]} join ho gaya ke *${clan.name}*\n` +
        `Members: ${clan.members.length}/50`,
        { mentions: [m.sender, target] }
    )
}

export default rpgPlugin(pluginConfig, handler, { tag: 'clan' });
