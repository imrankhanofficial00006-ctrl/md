// cr: Abdul MD
import { rpgPlugin } from '../../lib/rpg/bridge.js'
import { getDatabase } from '../../lib/rpg/bridge.js'
const pluginConfig = {
    name: 'clankick',
    alias: [],
    category: 'clan',
    description: 'Kick member se clan (leader only)',
    usage: '.clankick @user',
    example: '.clankick @user',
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
    if (clan.leader !== m.sender) return m.reply(`❌ Sirf leader jo sakta hai kick`)

    const target = m.mentionedJid?.[0] || m.quoted?.sender
    if (!target) {
        return m.reply(
            `👢 *CLAN KICK*\n\n` +
            `Tag ya reply member jo chahte hain nikala gaya\n\n` +
            `Misaal: *.clankick @user*`
        )
    }

    if (target === m.sender) return m.reply(`❌ Nahi sakta hai kick diri khud`)
    if (!clan.members.includes(target)) return m.reply(`❌ User nahi hai member clan ye`)

    clan.members = clan.members.filter(jid => jid !== target)
    db.setUser(target, { clanId: null })
    db.save()

    const emblem = clan.emblem || '🏰'

    await m.reply(
        `${emblem} *KICKED*\n\n` +
        `@${target.split('@')[0]} nikala gaya se *${clan.name}*\n` +
        `Remaining members: ${clan.members.length}/50`,
        { mentions: [target] }
    )
}

export default rpgPlugin(pluginConfig, handler, { tag: 'clan' });
