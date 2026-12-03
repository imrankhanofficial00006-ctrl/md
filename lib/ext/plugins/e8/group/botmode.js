// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
const __hmExports = {};
const pakasir = __hmNs(require("../../../src/lib/haimiya-pakasir.js"));
const { getDatabase } = require("../../../src/lib/haimiya-database.e8.js");

const pluginConfig = {
    name: 'botmode',
    alias: ['setmode', 'mode'],
    category: 'group',
    description: 'Set karein mode bot ke liye group ye',
    usage: '.botmode <md/cpanel/pushkontak/store/otp/all/jagagrup>',
    example: '.botmode store',
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    isAdmin: true,
    cooldown: 5,
    energi: 0,
    isEnabled: true
}

const MODES = {
    md: {
        name: 'Multi-Device',
        desc: 'Mode default ke sath sab feature Standard',
        allowedCategories: null,
        excludeCategories: ['cpanel', 'pushkontak', 'store']
    },
    all: {
        name: 'All Features',
        desc: 'Sab feature se sab mode sakta hai diakses',
        allowedCategories: null,
        excludeCategories: null
    },
    cpanel: {
        name: 'CPanel Pterodactyl',
        desc: 'Mode sirf ke liye panel server',
        allowedCategories: ['main', 'group', 'sticker', 'owner', 'tools', 'panel'],
        excludeCategories: null
    },
    pushkontak: {
        name: 'Push Kontak',
        desc: 'Mode sirf ke liye push Contact ke member',
        allowedCategories: ['owner', 'main', 'group', 'sticker', 'pushkontak'],
        excludeCategories: null
    },
    store: {
        name: 'Store/Toko',
        desc: 'Mode sirf ke liye Shop online',
        allowedCategories: ['main', 'group', 'sticker', 'owner', 'store'],
        excludeCategories: null
    },
    otp: {
        name: 'OTP Service',
        desc: 'Mode layanan OTP automatic',
        allowedCategories: ['main', 'group', 'sticker', 'owner'],
        excludeCategories: null
    },
    jagagrup: {
        name: 'Jaga Grup',
        desc: 'Mode minimalis sirf penjaga group',
        allowedCategories: ['main', 'group', 'owner', 'sticker', 'check karein', 'download'],
        excludeCategories: null
    }
}

const MODE_EMOJI = {
    md: '📱',
    all: '🌐',
    cpanel: '🖥️',
    pushkontak: '📤',
    store: '🛒',
    otp: '🔐',
    jagagrup: '🛡️'
}

function buildSelectRows(currentMode, prefix) {
    return Object.entries(MODES).map(([key, val]) => ({
        title: `${MODE_EMOJI[key]} ${key.toUpperCase()}${key === currentMode ? ' ✓' : ''} — ${val.name}`,
        description: val.desc,
        id: `${prefix}botmode ${key}`
    }))
}

async function handler(m, { sock }) {
    const db = getDatabase()
    const args = m.args || []
    const mode = (args[0] || '').toLowerCase()

    const groupData = db.getGroup(m.chat) || {}
    const currentMode = groupData.botMode || 'md'

    const sendModeMenu = async (extraText = '') => {
        const rows = buildSelectRows(currentMode, m.prefix)

        const buttons = [
            {
                name: 'single_select',
                buttonParamsJson: JSON.stringify({
                    title: '🔧 Chunein Mode Bot',
                    sections: [{ title: 'Mode Available', rows }]
                })
            }
        ]

        const autoorderStatus = groupData.storeConfig?.autoorder ? '✅ ON' : '❌ OFF'

        const bodyText =
            `🔧 *ʙᴏᴛ ᴍᴏᴅᴇ*\n\n` +
            (extraText ? `${extraText}\n\n` : '') +
            `> Mode waqt ye: *${currentMode.toUpperCase()}* (${MODES[currentMode]?.name || 'Unknown'})\n` +
            (currentMode === 'store' ? `> Autoorder: *${autoorderStatus}*\n` : '') +
            `\n*📋 Tafseel MODE:*\n\n` +
            Object.entries(MODES).map(([key, val]) =>
                `- *${MODE_EMOJI[key]} ${key.toUpperCase()} — ${val.name}*\n  ${val.desc}`
            ).join('\n\n') +
            `\n\n> Chunein mode se Button neeche 👇\n` +
            `> _Pengaturan valid hai per-grup_`

        await sock.sendButton(
            m.chat,
            null,
            bodyText,
            m,
            { buttons }
        )
    }

    if (!mode) {
        return await sendModeMenu()
    }

    if (!Object.keys(MODES).includes(mode)) {
        return await sendModeMenu(`❌ Mode *"${mode}"* ghalat hai. Chunein se list neeche diye gaye:`)
    }

    const isAutoorder = false

    const newGroupData = {
        ...groupData,
        botMode: mode
    }

    if (mode === 'store') {
        let pakasirEnabled = false
        try {
            pakasirEnabled = pakasir.isEnabled()
        } catch (e) {}

        if (isAutoorder && !pakasirEnabled) {
            return m.reply(
                `⚠️ *ᴀᴜᴛᴏᴏʀᴅᴇʀ ᴛɪᴅᴀᴋ ʙɪsᴀ ᴅɪᴀᴋᴛɪꜰᴋᴀɴ*\n\n` +
                `> Pakasir abhi nahi dikonfigurasi!\n\n` +
                `*ᴄᴀʀᴀ sᴇᴛᴜᴘ:*\n` +
                `1. Kholein \`config.js\`\n` +
                `2. Set \`pakasir.slug\` aur \`pakasir.apiKey\`\n` +
                `3. Restart bot\n\n` +
                `> Ya istemal karein mode manual:\n` +
                `\`${m.prefix}botmode store\``
            )
        }

        newGroupData.storeConfig = {
            ...(groupData.storeConfig || {}),
            autoorder: isAutoorder,
            products: groupData.storeConfig?.products || []
        }
    }

    db.setGroup(m.chat, newGroupData)
    db.save()

    await m.react('✅')

    let extraInfo = ''
    if (mode === 'store') {
        const products = newGroupData.storeConfig?.products || []
        extraInfo = isAutoorder
            ? `\n\n✅ *Autoorder on!*\n> Payment automatic via Pakasir\n> Product: \`${products.length}\` item`
            : `\n\n📋 *Manual mode*\n> Admin zaroorat hai confirm order manual\n> Product: \`${products.length}\` item\n\n` +
              `*ᴘᴀɴᴅᴜᴀɴ:*\n` +
              `> \`${m.prefix}addprod <kode> <qeemat> <naam>\`\n` +
              `> \`${m.prefix}listprod\` - Dekhein Product`
    }

    if (mode === 'jagagrup') {
        extraInfo = `\n\n🛡️ *Jaga Group on!*\n` +
            `> Plugin on: main, group, owner, sticker, check karein, download\n` +
            `> Plugin doosra disabled ke liye group ye`
    }

    const rows = buildSelectRows(mode, m.prefix)
    const buttons = [
        {
            name: 'single_select',
            buttonParamsJson: JSON.stringify({
                title: '🔄 Badlein Mode',
                sections: [{ title: 'Mode Baqi', rows }]
            })
        }
    ]

    await sock.sendButton(
        m.chat,
        null,
        `✅ *ᴍᴏᴅᴇ ᴅɪᴜʙᴀʜ*\n\n` +
        `> Mode: *${MODE_EMOJI[mode]} ${mode.toUpperCase()}* (${MODES[mode].name})\n` +
        `> Group: *${m.chat.split('@')[0]}*\n` +
        (mode === 'store' ? `> Autoorder: *${isAutoorder ? 'ON' : 'OFF'}*\n` : '') +
        extraInfo +
        `\n\n> Type karein \`${m.prefix}menu\` ke liye dekh raha hai menu.\n` +
        `> Chahte hain badlein mode doosra? Chunein se Button neeche 👇`,
        m,
        { buttons }
    )
}

function getGroupMode(chatJid, db) {
    const globalMode = db.setting('botMode') || 'md'
    if (!chatJid?.endsWith('@g.us')) return globalMode
    const groupData = db.getGroup(chatJid) || {}
    return groupData.botMode || globalMode
}

function getModeCategories(mode) {
    const modeConfig = MODES[mode] || MODES.md
    return {
        allowed: modeConfig.allowedCategories,
        excluded: modeConfig.excludeCategories
    }
}

function filterCategoriesByMode(categories, mode) {
    const modeConfig = MODES[mode] || MODES.md

    if (modeConfig.allowedCategories) {
        return categories.filter(cat => modeConfig.allowedCategories.includes(cat.toLowerCase()))
    }

    if (modeConfig.excludeCategories) {
        return categories.filter(cat => !modeConfig.excludeCategories.includes(cat.toLowerCase()))
    }

    return categories
}


Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
Object.defineProperty(__hmExports, "getGroupMode", { enumerable: true, get: () => getGroupMode });
Object.defineProperty(__hmExports, "getModeCategories", { enumerable: true, get: () => getModeCategories });
Object.defineProperty(__hmExports, "filterCategoriesByMode", { enumerable: true, get: () => filterCategoriesByMode });
Object.defineProperty(__hmExports, "MODES", { enumerable: true, get: () => MODES });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
