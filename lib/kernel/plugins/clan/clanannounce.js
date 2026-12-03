// cr: Abdul MD
import { rpgPlugin } from '../../lib/rpg/bridge.js'
import { getDatabase } from '../../lib/rpg/bridge.js';
const pluginConfig = {
    name: 'clanannounce',
    alias: [],
    category: 'clan',
    description: 'Bhejein Announcement ke sab member clan',
    usage: '.clanannounce <paigham>',
    example: '.clanannounce Kal maujood hai event war!',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 30,
    energi: 0,
    isEnabled: true
}

async function handler(m, { sock }) {
    const db = getDatabase()
    const user = db.getUser(m.sender)
    const message = m.text?.trim()

    if (!message) {
        return m.reply(`📢 *ᴄʟᴀɴ ᴀɴɴᴏᴜɴᴄᴇ*\n\n> Bhejein Announcement ke sab member clan\n\n> Misaal: .clanannounce Kal maujood hai event war!`)
    }

    if (!user.clanId) {
        return m.reply(`❌ Aap abhi nahi ke paas hai clan!`)
    }

    const clan = db.db.data.clans[user.clanId]
    if (!clan) {
        return m.reply(`❌ Clan nahi mila!`)
    }

    if (clan.leader !== m.sender && clan.roles?.[m.sender] !== 'coleader') {
        return m.reply(`❌ Sirf *Leader* ya *Co-Leader* jo sakta hai announce!`)
    }

    const userData = db.getUser(m.sender)
    const userName = userData?.name || m.pushName || m.sender.split('@')[0]

    let txt = `📢 *ᴄʟᴀɴ ᴀɴɴᴏᴜɴᴄᴇᴍᴇɴᴛ*\n\n`
    txt += `╭┈┈⬡「 🏰 *${clan.name}* 」\n`
    txt += `┃ 👑 Se: *${userName}*\n`
    txt += `┃ 📝 Paigham:\n`
    txt += `┃ *${message}*\n`
    txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`
    txt += `> Type karein .c ke liye reply karein di clan chat`

    let successCount = 0
    for (const member of clan.members) {
        await sock.sendMessage(member, { text: txt }).catch(() => {})
        successCount++
    }

    await m.reply(`✅ Announcement Sent ke *${successCount}* member clan!`)
}

export default rpgPlugin(pluginConfig, handler, { tag: 'clan' });
