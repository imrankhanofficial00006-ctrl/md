// cr: Abdul MD
import { rpgPlugin } from '../../lib/rpg/bridge.js'
import { getDatabase } from '../../lib/rpg/bridge.js';
const pluginConfig = {
    name: 'clanwarhistory',
    alias: [],
    category: 'clan',
    description: 'Dekhein History clan war',
    usage: '.clanwarhistory',
    example: '.clanwarhistory',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true
}

async function handler(m) {
    const db = getDatabase()
    const user = db.getUser(m.sender)

    if (!user.clanId) {
        return m.reply(`❌ Aap abhi nahi ke paas hai clan!`)
    }

    const clan = db.db.data.clans[user.clanId]
    if (!clan) {
        return m.reply(`❌ Clan nahi mila!`)
    }

    if (!db.db.data.warHistory) db.db.data.warHistory = []

    const warHistory = db.db.data.warHistory
        .filter(war => war.attacker === clan.id || war.defender === clan.id)
        .slice(-10)
        .reverse()

    if (warHistory.length === 0) {
        return m.reply(`📜 *ʀɪᴡᴀʏᴀᴛ ᴡᴀʀ*\n\n> Clan *${clan.name}* abhi nahi rakhta hai History War!`)
    }

    let txt = `📜 *ʀɪᴡᴀʏᴀᴛ ᴡᴀʀ* [${clan.name}]\n\n`

    for (let i = 0; i < warHistory.length; i++) {
        const war = warHistory[i]
        const isAttacker = war.attacker === clan.id
        const opponentId = isAttacker ? war.defender : war.attacker
        const opponent = db.db.data.clans[opponentId]
        const opponentName = opponent?.name || 'Unknown Clan'

        const isWin = (isAttacker && war.attackerScore > war.defenderScore) ||
                      (!isAttacker && war.defenderScore > war.attackerScore)

        const result = isWin ? '✅ WIN' : '❌ LOSE'
        const date = new Date(war.endTime).toLocaleDateString('id-ID')

        txt += `╭┈┈⬡「 ${i+1} 」\n`
        txt += `┃ 📅 ${date}\n`
        txt += `┃ 🆚 Vs *${opponentName}*\n`
        txt += `┃ 📊 ${war.attackerScore} - ${war.defenderScore}\n`
        txt += `┃ 🎯 *${result}*\n`
        txt += `╰┈┈┈┈┈┈┈┈⬡\n`
        if (i < warHistory.length - 1) txt += `\n`
    }

    const wins = warHistory.filter(war => {
        const isAttacker = war.attacker === clan.id
        return (isAttacker && war.attackerScore > war.defenderScore) ||
               (!isAttacker && war.defenderScore > war.attackerScore)
    }).length

    const totalWars = warHistory.length
    const winRate = Math.floor((wins / totalWars) * 100)

    txt += `\n╭┈┈⬡「 📊 *ᴛᴏᴛᴀʟ* 」\n`
    txt += `┃ 🏆 Jeet gaye: *${wins}*\n`
    txt += `┃ 📉 Haar gaye: *${totalWars - wins}*\n`
    txt += `┃ 📈 Win rate: *${winRate}%*\n`
    txt += `╰┈┈┈┈┈┈┈┈⬡`

    await m.reply(txt)
}

export default rpgPlugin(pluginConfig, handler, { tag: 'clan' });
