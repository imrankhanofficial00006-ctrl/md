// cr: Abdul MD
import { rpgPlugin } from '../../lib/rpg/bridge.js'
import { getDatabase } from '../../lib/rpg/bridge.js'
import config from '../../lib/rpg/bridge.js'
const pluginConfig = {
    name: 'buyfitur',
    alias: [],
    category: 'user',
    description: 'Khareedein feature premium (1 feature = 3000 Coins)',
    usage: '.buyfitur [nama_fitur]',
    example: '.buyfitur',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true
}

const PRICE_PER_FEATURE = 3000

const PREMIUM_FEATURES = [
    { id: 'sticker', name: 'Sticker Unlimited', desc: 'Unlimited sticker commands' },
    { id: 'downloader', name: 'Downloader Pro', desc: 'Download baghair limit' },
    { id: 'ai', name: 'AI Access', desc: 'Access feature AI premium' },
    { id: 'tools', name: 'Advanced Tools', desc: 'Tools eksklusif' },
    { id: 'game', name: 'Game Bonus', desc: '2x rewards game' }
]

function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

async function handler(m, { sock }) {
    const db = getDatabase()
    const user = db.getUser(m.sender) || db.setUser(m.sender)
    const featureName = m.args[0]?.toLowerCase()

    if (user.isPremium || config.isPremium(m.sender)) {
        return m.reply(
            `*ᴘʀᴇᴍɪᴜᴍ ᴜsᴇʀ*\n\n` +
            `> Aap ho chuka premium!\n` +
            `> Sab feature ho chuka ter-unlock!`
        )
    }

    if (!featureName) {
        const unlockedFeatures = user.unlockedFeatures || []

        let text = `╭━━━━━━━━━━━━━━━━━╮\n`
        text += `┃  🛒 *ʙᴜʏ ꜰɪᴛᴜʀ*\n`
        text += `╰━━━━━━━━━━━━━━━━━╯\n\n`

        text += `> Qeemat: *${formatNumber(PRICE_PER_FEATURE)}* bal/feature\n`
        text += `> Coins: *${formatNumber(user.koin || 0)}*\n\n`

        text += `╭┈┈⬡「 📋 *ꜰɪᴛᴜʀ* 」\n`

        for (const feature of PREMIUM_FEATURES) {
            const isUnlocked = unlockedFeatures.includes(feature.id)
            const status = isUnlocked ? '✅' : '🔒'
            text += `┃ ${status} *${feature.name}*\n`
            text += `┃    _${feature.desc}_\n`
            text += `┃    ID: \`${feature.id}\`\n`
            text += `┃\n`
        }

        text += `╰┈┈┈┈┈┈┈┈⬡\n\n`
        text += `> Istemal karein: \`.buyfitur <id>\`\n`
        text += `> Ya toh *Premium* unlock sab!`

        await m.reply(text)
        return
    }

    const feature = PREMIUM_FEATURES.find(f => f.id === featureName)

    if (!feature) {
        return m.reply(
            `❌ *ɢᴀɢᴀʟ*\n\n` +
            `> Feature \`${featureName}\` nahi mila\n` +
            `> Type karein \`.buyfitur\` ke liye dekhein list`
        )
    }

    const unlockedFeatures = user.unlockedFeatures || []

    if (unlockedFeatures.includes(feature.id)) {
        return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Feature \`${feature.name}\` ho chuka ter-unlock!`)
    }

    if ((user.koin || 0) < PRICE_PER_FEATURE) {
        return m.reply(
            `❌ *ɢᴀɢᴀʟ*\n\n` +
            `> Coins nahi sirf!\n` +
            `> Zaroorat hai: *${formatNumber(PRICE_PER_FEATURE)}*\n` +
            `> Aap ke paas hai: *${formatNumber(user.koin || 0)}*`
        )
    }

    db.updateKoin(m.sender, -PRICE_PER_FEATURE)
    unlockedFeatures.push(feature.id)
    db.setUser(m.sender, { unlockedFeatures })

    const newKoin = db.getUser(m.sender).koin

    m.react('✅')

    await m.reply(
        `✅ *ꜰɪᴛᴜʀ ᴅɪ-ᴜɴʟᴏᴄᴋ*\n\n` +
        `╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ* 」\n` +
        `┃ 🎁 ꜰɪᴛᴜʀ: *${feature.name}*\n` +
        `┃ 💵 ʜᴀʀɢᴀ: *-${formatNumber(PRICE_PER_FEATURE)}* bal\n` +
        `┃ 💰 sɪsᴀ: *${formatNumber(newKoin)}*\n` +
        `╰┈┈⬡\n\n` +
        `> _${feature.desc}_\n\n` +
        `> 💡 Tip: Toh *Premium* ke liye unlock Sab!`
    )
}

export default rpgPlugin(pluginConfig, handler, { tag: 'user' });
export { PREMIUM_FEATURES }
