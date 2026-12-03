// cr: Abdul MD
import { rpgPlugin } from '../../lib/rpg/bridge.js'
import { getDatabase } from '../../lib/rpg/bridge.js';
const pluginConfig = {
    name: 'clanceckin',
    alias: [],
    category: 'clan',
    description: 'Checkin Daily ke liye mila XP clan',
    usage: '.clanceckin',
    example: '.clanceckin',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 86400,
    energi: 0,
    isEnabled: true
}

const BASE_XP = 100
const STREAK_BONUS = 25

async function handler(m) {
    const db = getDatabase()
    const user = db.getUser(m.sender)

    if (!user.clanId) {
        return m.reply(`❌ Aap abhi nahi ke paas hai clan!\n> Banayein clan ke sath *.clancreate*`)
    }

    const clan = db.db.data.clans[user.clanId]
    if (!clan) {
        return m.reply(`❌ Clan nahi mila!`)
    }

    const today = new Date().toDateString()
    if (!clan.checkins) clan.checkins = {}
    if (!clan.memberXP) clan.memberXP = {}

    if (clan.checkins[m.sender] === today) {
        return m.reply(`✅ Aap ho chuka checkin din ye!\n> Wapis kal ke liye sakta hai XP dobara!`)
    }

    let streak = clan.checkinStreak?.[m.sender] || 0
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    const lastCheckin = clan.lastCheckin?.[m.sender]

    if (lastCheckin === yesterday.toDateString()) {
        streak++
    } else {
        streak = 1
    }

    const bonusXP = streak * STREAK_BONUS
    const totalXP = BASE_XP + bonusXP

    if (!clan.checkinStreak) clan.checkinStreak = {}
    if (!clan.lastCheckin) clan.lastCheckin = {}

    clan.checkins[m.sender] = today
    clan.checkinStreak[m.sender] = streak
    clan.lastCheckin[m.sender] = today
    clan.exp = (clan.exp || 0) + totalXP
    clan.memberXP[m.sender] = (clan.memberXP[m.sender] || 0) + totalXP

    await db.save()

    let txt = `✅ *ᴄʟᴀɴ ᴄʜᴇᴄᴋɪɴ!*\n\n`
    txt += `╭┈┈⬡「 📋 *ʜᴀꜱɪʟ* 」\n`
    txt += `┃ 📛 Clan: *${clan.name}*\n`
    txt += `┃ 👤 Member: @${m.sender.split('@')[0]}\n`
    txt += `┃ 🔥 Streak: *${streak} din*\n`
    txt += `┃ 🎁 XP mila: *+${totalXP}*\n`
    txt += `┃   └ Base: ${BASE_XP} + Bonus: ${bonusXP}\n`
    txt += `┃ 📈 Total XP clan: *${(clan.exp || 0).toLocaleString('id-ID')}*\n`
    txt += `╰┈┈┈┈┈┈┈┈⬡`

    await m.reply(txt, { mentions: [m.sender] })
}

export default rpgPlugin(pluginConfig, handler, { tag: 'clan' });
