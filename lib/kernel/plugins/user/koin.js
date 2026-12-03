// cr: Abdul MD
import { rpgPlugin } from '../../lib/rpg/bridge.js'
import config from '../../lib/rpg/bridge.js'
import { getDatabase } from '../../lib/rpg/bridge.js'
const pluginConfig = {
    name: 'koin',
    alias: [],
    category: 'user',
    description: 'Check karein Coins user',
    usage: '.koin [@user]',
    example: '.koin',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true
}

function formatKoin(num) {
    if (num >= 1000000000000) return (num / 1000000000000).toFixed(2) + 'T'
    if (num >= 1000000000) return (num / 1000000000).toFixed(2) + 'B'
    if (num >= 1000000) return (num / 1000000).toFixed(2) + 'M'
    if (num >= 1000) return (num / 1000).toFixed(2) + 'K'
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

async function handler(m, { sock }) {
    const db = getDatabase()

    let targetJid = m.sender
    let targetName = m.pushName || 'Aap'

    if (m.quoted) {
        targetJid = m.quoted.sender
        targetName = m.quoted.pushName || targetJid.split('@')[0]
    } else if (m.mentionedJid?.length) {
        targetJid = m.mentionedJid[0]
        targetName = targetJid.split('@')[0]
    }

    const user = db.getUser(targetJid) || db.setUser(targetJid)
    const koinDisplay = formatKoin(user.koin || 0)

    const isSelf = targetJid === m.sender

    let text = `*〔 💰 COINS INFO 〕*\n\n`

text += `*〔 👤 User 〕* ${targetName}\n`
text += `*〔 💰 Coins 〕* ${koinDisplay}\n`
const isOwner = config.isOwner(targetJid) ? 'Owner' : ''
const isPremium = user.isPremium ? 'Premium' : 'Free'

text += `*〔 💎 Status 〕* ${isOwner || isPremium}\n`

if (isSelf) {
  text += `\n*〔 🛒 SHOP 〕*\n`
  text += `• \`.buyenergi <jml>\` (1 = 100 Coins)\n`
  text += `• \`.buyfitur\` (1 = 3000 Coins)\n`
  text += `\n_🎮 Game khelein ke liye sakta hai Coins!_`
}

    await m.reply(text)
}

export default rpgPlugin(pluginConfig, handler, { tag: 'user' });
