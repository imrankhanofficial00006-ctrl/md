// cr: Abdul MD
import { rpgPlugin } from '../../lib/rpg/bridge.js'
import { getDatabase } from '../../lib/rpg/bridge.js';
const pluginConfig = {
    name: 'clanjoinraid',
    alias: [],
    category: 'clan',
    description: 'Join raid clan aur kill monster',
    usage: '.clanjoinraid',
    example: '.clanjoinraid',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 2,
    isEnabled: true
}

async function handler(m) {
    const db = getDatabase()
    const user = db.getUser(m.sender)

    if (!user.clanId) {
        return m.reply(`❌ Aap abhi nahi ke paas hai clan!`)
    }

    const clan = db.db.data.clans[user.clanId]
    if (!clan || !clan.raid || !clan.raid.active) {
        return m.reply(`❌ Nahi maujood hai raid jo on!\n> Leader sakta hai shuru karein raid ke sath *.clanraid*`)
    }

    const raid = clan.raid

    if (Date.now() > raid.endTime) {
        raid.active = false
        await db.save()
        return m.reply(`⏰ Raid ho chuka ended!\n> Shuru karein raid naya ke sath *.clanraid*`)
    }

    if (raid.kills >= raid.targetKills) {
        raid.active = false
        await db.save()
        return m.reply(`✅ Raid ho chuka khatam!\n> Sab target ho chuka Fulfilled.`)
    }

    const userPower = 50 + (user.level || 1) * 5
    const kills = Math.floor(Math.random() * (Math.floor(userPower / 20))) + 1
    const finalKills = Math.min(kills, raid.targetKills - raid.kills)

    raid.kills += finalKills
    if (!raid.participants.includes(m.sender)) {
        raid.participants.push(m.sender)
    }
    raid.contributions[m.sender] = (raid.contributions[m.sender] || 0) + finalKills

    let timeLeft = Math.max(0, Math.floor((raid.endTime - Date.now()) / 1000))
    const minutes = Math.floor(timeLeft / 60)
    const seconds = timeLeft % 60

    let replyText = `⚔️ *ʀᴀɪᴅ ᴘʀᴏɢʀᴇꜱꜱ*\n\n`
    replyText += `╭┈┈⬡「 🎯 *ᴋɪʟʟꜱ* 」\n`
    replyText += `┃ 👤 @${m.sender.split('@')[0]}\n`
    replyText += `┃ 💀 Kills: *+${finalKills}*\n`
    replyText += `┃ 📊 Total kills: *${raid.kills} / ${raid.targetKills}*\n`
    replyText += `┃ ⏰ Time left: ${minutes}m ${seconds}s\n`
    replyText += `╰┈┈┈┈┈┈┈┈⬡`

    if (raid.kills >= raid.targetKills) {
        raid.active = false

        const totalReward = raid.reward + (raid.kills * 100)
        const totalXp = raid.xp

        if (!clan.bank) clan.bank = 0
        clan.bank += totalReward
        clan.exp = (clan.exp || 0) + totalXp

        const sortedContributors = Object.entries(raid.contributions)
            .sort((a, b) => b[1] - a[1])

        replyText += `\n\n🎉 *ʀᴀɪᴅ ᴄᴏᴍᴘʟᴇᴛᴇᴅ!*\n\n`
        replyText += `╭┈┈⬡「 🎁 *ʀᴇᴡᴀʀᴅꜱ* 」\n`
        replyText += `┃ 💰 Reward clan: *Rp ${totalReward.toLocaleString('id-ID')}*\n`
        replyText += `┃ 📈 XP clan: *+${totalXp}*\n`
        replyText += `┃ 👥 Participants: ${raid.participants.length}\n`
        replyText += `╰┈┈┈┈┈┈┈┈⬡\n\n`
        replyText += `╭┈┈⬡「 🏆 *ᴛᴏᴘ ᴋɪʟʟᴇʀꜱ* 」\n`

        for (let i = 0; i < Math.min(3, sortedContributors.length); i++) {
            const [participant, killCount] = sortedContributors[i]
            const medal = i === 0 ? '🏆' : i === 1 ? '🥈' : '🥉'
            replyText += `┃ ${medal} @${participant.split('@')[0]}: ${killCount} kills\n`
        }
        replyText += `╰┈┈┈┈┈┈┈┈⬡`

        for (const participant of raid.participants) {
            const bonus = Math.floor(totalReward / raid.participants.length)
            db.updateKoin(participant, bonus)
            if (!clan.memberXP) clan.memberXP = {}
            clan.memberXP[participant] = (clan.memberXP[participant] || 0) + Math.floor(totalXp / raid.participants.length)
        }
    }

    await db.save()
    await m.reply(replyText, { mentions: [m.sender] })
}

export default rpgPlugin(pluginConfig, handler, { tag: 'clan' });
