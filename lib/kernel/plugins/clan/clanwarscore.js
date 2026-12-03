// cr: Abdul MD
import { rpgPlugin } from '../../lib/rpg/bridge.js'
import { getDatabase } from '../../lib/rpg/bridge.js';
const pluginConfig = {
    name: 'clanwarscore',
    alias: [],
    category: 'clan',
    description: 'Dekhein Score clan war',
    usage: '.clanwarscore',
    example: '.clanwarscore',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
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

    if (!db.db.data.activeWars) db.db.data.activeWars = {}

    let activeWar = null
    for (const war of Object.values(db.db.data.activeWars)) {
        if (war.attacker === clan.id || war.defender === clan.id) {
            activeWar = war
            break
        }
    }

    if (!activeWar) {
        return m.reply(`❌ Clanmu ho raha nahi mein War!`)
    }

    const attackerClan = db.db.data.clans[activeWar.attacker]
    const defenderClan = db.db.data.clans[activeWar.defender]
    const timeLeft = Math.max(0, activeWar.endTime - Date.now())
    const hoursLeft = Math.floor(timeLeft / (1000 * 60 * 60))
    const minutesLeft = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60))

    let txt = `⚔️ *ᴄʟᴀɴ ᴡᴀʀ ꜱᴄᴏʀᴇ*\n\n`
    txt += `╭┈┈⬡「 🏆 *ꜱᴄᴏʀᴇ* 」\n`
    txt += `┃ ⚔️ ${attackerClan.name}: *${activeWar.attackerScore} pts*\n`
    txt += `┃ 🛡️ ${defenderClan.name}: *${activeWar.defenderScore} pts*\n`
    txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`
    txt += `╭┈┈⬡「 ⏰ *ᴛɪᴍᴇ ʟᴇꜰᴛ* 」\n`
    txt += `┃ ⏱️ ${hoursLeft} jam ${minutesLeft} minute\n`
    txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`

    if (activeWar.attackerScore > activeWar.defenderScore) {
        txt += `> 🔥 *${attackerClan.name}* ho raha unggul!`
    } else if (activeWar.defenderScore > activeWar.attackerScore) {
        txt += `> 🛡️ *${defenderClan.name}* ho raha unggul!`
    } else {
        txt += `> ⚖️ Score imbang! Chalein menangkan War!`
    }

    await m.reply(txt)
}

export default rpgPlugin(pluginConfig, handler, { tag: 'clan' });
