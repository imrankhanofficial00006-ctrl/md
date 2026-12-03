// cr: Abdul MD
const { getDatabase } = require("../../../src/lib/database.js")

const pluginConfig = {
    name: 'whitelistgc',
    alias: ['wlgc', 'unwhitelistgc', 'unwlgc', 'listwhitelistgc', 'listwlgc', 'whitelistmode'],
    category: 'owner',
    description: 'Mode whitelist — bot sirf on Group mein jo registered',
    usage: '.whitelistgc <id> | .unwhitelistgc <id> | .listwlgc | .whitelistmode on/off',
    example: '.whitelistgc 1203xxxxxx@g.us',
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true
}

const AI = {
    warn: (msg) => `🌸 *Hmm~ Perhatiin pehle ya!*\n\n> ${msg}`,
}

// ── Export ke liye istemal hota hai handler.js ───────────────────────────────────────────
function isWhitelistModeActive(db) {
    return db.setting('whitelistGcMode') === true
}

function getWhitelistedGroups(db) {
    return db.setting('whitelistedGroups') || []
}

function isGroupWhitelisted(jid, db) {
    return getWhitelistedGroups(db).includes(jid)
}

module.exports.isWhitelistModeActive = isWhitelistModeActive
module.exports.getWhitelistedGroups  = getWhitelistedGroups
module.exports.isGroupWhitelisted    = isGroupWhitelisted

function resolveGcJid(input) {
    if (!input) return null
    if (input.endsWith('@g.us')) return input
    if (/^\d+$/.test(input)) return input + '@g.us'
    return null
}

async function handler(m, { sock }) {
    const db  = getDatabase()
    const cmd = m.command.toLowerCase()

    const isAdd    = ['whitelistgc', 'wlgc'].includes(cmd)
    const isDel    = ['unwhitelistgc', 'unwlgc'].includes(cmd)
    const isList   = ['listwhitelistgc', 'listwlgc'].includes(cmd)
    const isToggle = cmd === 'whitelistmode'

    // ── TOGGLE MODE ──────────────────────────────────────────────────────────
    if (isToggle) {
        const sub = m.args?.[0]?.toLowerCase()
        const active = isWhitelistModeActive(db)

        if (!sub || !['on', 'off'].includes(sub)) {
            const list = getWhitelistedGroups(db)
            return m.reply(
                `🛡️ *ᴡʜɪᴛᴇʟɪsᴛ ᴍᴏᴅᴇ*\n\n` +
                `╭┈┈⬡「 📋 *sᴛᴀᴛᴜs* 」\n` +
                `┃ 🛡️ ᴍᴏᴅᴇ: *${active ? '🟢 ACTIVE' : '🔴 INACTIVE'}*\n` +
                `┃ 📋 ᴛᴇʀᴅᴀꜰᴛᴀʀ: *${list.length}* group\n` +
                `╰┈┈⬡\n\n` +
                `╭┈┈⬡「 📋 *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ* 」\n` +
                `┃ ◦ \`${m.prefix}whitelistmode on\` — On karein\n` +
                `┃ ◦ \`${m.prefix}whitelistmode off\` — Off karein\n` +
                `┃ ◦ \`${m.prefix}whitelistgc <id>\` — Add karein group\n` +
                `┃ ◦ \`${m.prefix}listwlgc\` — Dekhein list\n` +
                `╰┈┈⬡\n\n` +
                `> _Saat on, sirf group Registered jo sakta hai istemal karein bot~\n` +
                `> Chat Private (PM) Fixed freely, nahi terpengaruh 🌸_`
            )
        }

        if (sub === 'on') {
            if (active) return m.reply(AI.warn('Mode whitelist ho chuka on ye~'))

            const list = getWhitelistedGroups(db)
            if (list.length === 0) {
                return m.reply(
                    `❌ *ɢᴀɢᴀʟ*\n\n` +
                    `> Abhi nahi maujood hai group jo di-whitelist~\n` +
                    `> Add karein pehle istemal karein \`${m.prefix}whitelistgc <id>\` ya! 🌸`
                )
            }

            db.setting('whitelistGcMode', true)
            m.react('🛡️')
            return m.reply(
                `🛡️ *ᴡʜɪᴛᴇʟɪsᴛ ᴍᴏᴅᴇ ᴅɪᴀᴋᴛɪꜰᴋᴀɴ* 🌸\n\n` +
                `╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ* 」\n` +
                `┃ 🛡️ sᴛᴀᴛᴜs: *🟢 On*\n` +
                `┃ 📋 ɢʀᴜᴘ ᴛᴇʀᴅᴀꜰᴛᴀʀ: *${list.length}*\n` +
                `╰┈┈⬡\n\n` +
                `> _Sekarang bot sirf sakta hai istemal hota hai Group mein jo Registered~ 💖_\n` +
                `> _PM Fixed freely jaise normal~_`
            )
        }

        if (sub === 'off') {
            if (!active) return m.reply(AI.warn('Mode whitelist ho chuka nahi on ye~'))

            db.setting('whitelistGcMode', false)
            m.react('✅')
            return m.reply(
                `✅ *ᴡʜɪᴛᴇʟɪsᴛ ᴍᴏᴅᴇ ᴅɪɴᴏɴᴀᴋᴛɪꜰᴋᴀɴ* 🌸\n\n` +
                `> Bot sakta hai istemal hota hai di sab group dobara~ 💕`
            )
        }
    }

    // ── LIST ──────────────────────────────────────────────────────────────────
    if (isList) {
        const list = getWhitelistedGroups(db)
        const active = isWhitelistModeActive(db)

        if (list.length === 0) {
            return m.reply(
                `🛡️ *ʟɪsᴛ ᴡʜɪᴛᴇʟɪsᴛ ɢʀᴜᴘ*\n\n` +
                `> Abhi nahi maujood hai group jo di-whitelist~\n\n` +
                `> Istemal karein \`${m.prefix}whitelistgc <id>\` ke liye add kar raha hai`
            )
        }

        let txt = `🛡️ *ʟɪsᴛ ᴡʜɪᴛᴇʟɪsᴛ ɢʀᴜᴘ*\n\n`
        txt += `╭┈┈⬡「 ✅ *ɢʀᴜᴘ* 」\n`
        for (const [i, jid] of list.entries()) {
            const meta = await sock.groupMetadata(jid).catch(() => null)
            const name = meta?.subject || 'Unknown Group'
            txt += `┃ ${i + 1}. *${name}*\n`
            txt += `┃    \`${jid}\`\n`
        }
        txt += `╰┈┈⬡\n\n`
        txt += `> ᴍᴏᴅᴇ: *${active ? '🟢 ACTIVE' : '🔴 INACTIVE'}*\n`
        txt += `> ᴛᴏᴛᴀʟ: \`${list.length}\` group Registered`

        return m.reply(txt)
    }

    // ── RESOLVE TARGET GC ─────────────────────────────────────────────────────
    const rawInput = m.args?.[0] || ''

    let targetJid = null
    if (!rawInput && m.isGroup) {
        targetJid = m.chat
    } else {
        targetJid = resolveGcJid(rawInput)
    }

    if (!targetJid) {
        return m.reply(
            `🛡️ *ᴡʜɪᴛᴇʟɪsᴛ ɢʀᴜᴘ*\n\n` +
            `╭┈┈⬡「 📋 *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ* 」\n` +
            `┃ ◦ \`${m.prefix}whitelistgc <id>\` — Add karein group\n` +
            `┃ ◦ \`${m.prefix}whitelistgc\` (Group mein) — Whitelist group ye\n` +
            `┃ ◦ \`${m.prefix}unwhitelistgc <id>\` — Delete karein se whitelist\n` +
            `┃ ◦ \`${m.prefix}listwlgc\` — Dekhein list\n` +
            `┃ ◦ \`${m.prefix}whitelistmode on/off\` — Toggle mode\n` +
            `╰┈┈⬡\n\n` +
            `> _Format ID: \`120363xxxxxx@g.us\`_\n` +
            `> _Atau run karein mein mein group target baghair argumen~_ 🌸`
        )
    }

    const list = getWhitelistedGroups(db)
    const meta = await sock.groupMetadata(targetJid).catch(() => null)
    const groupName = meta?.subject || targetJid

    // ── ADD ke whitelist ──────────────────────────────────────────────────────
    if (isAdd) {
        if (list.includes(targetJid)) {
            return m.reply(AI.warn(`Group *${groupName}* ho chuka maujood hai mein whitelist ye~`))
        }

        list.push(targetJid)
        db.setting('whitelistedGroups', list)

        m.react('🛡️')
        return m.reply(
            `🛡️ *ɢʀᴜᴘ ᴅɪᴛᴀᴍʙᴀʜᴋᴀɴ ᴋᴇ ᴡʜɪᴛᴇʟɪsᴛ* 🌸\n\n` +
            `╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ* 」\n` +
            `┃ 📛 ɴᴀᴍᴀ: *${groupName}*\n` +
            `┃ 🆔 ɪᴅ: \`${targetJid}\`\n` +
            `┃ 📋 ᴛᴏᴛᴀʟ: *${list.length}* group\n` +
            `╰┈┈⬡\n\n` +
            `> _${isWhitelistModeActive(db)
                ? 'Mode whitelist ho raha Active, is Group seedha sakta use karein bot~'
                : `Mode whitelist abhi Active nahi hai. ON karein ke sath \`${m.prefix}whitelistmode on\``} 💖_`
        )
    }

    // ── DEL se whitelist ────────────────────────────────────────────────────
    if (isDel) {
        if (!list.includes(targetJid)) {
            return m.reply(AI.warn(`Group *${groupName}* maujood nahi hai mein whitelist ye~`))
        }

        const updated = list.filter(j => j !== targetJid)
        db.setting('whitelistedGroups', updated)

        m.react('✅')
        return m.reply(
            `✅ *ɢʀᴜᴘ ᴅɪʜᴀᴘᴜs ᴅᴀʀɪ ᴡʜɪᴛᴇʟɪsᴛ* 🌸\n\n` +
            `╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ* 」\n` +
            `┃ 📛 ɴᴀᴍᴀ: *${groupName}*\n` +
            `┃ 🆔 ɪᴅ: \`${targetJid}\`\n` +
            `┃ 📋 sɪsᴀ: *${updated.length}* group\n` +
            `╰┈┈⬡\n\n` +
            `${updated.length === 0 && isWhitelistModeActive(db)
                ? `> ⚠️ _Whitelist empty lekin mode abhi bhi Active hai — tamam Group hoga rejected! OFF karein mode ya add karein Group dobara~_`
                : `> _Grup ye nahi kar sakte use karein bot dobara (agar mode Active)~ 💕_`}`
        )
    }
}

module.exports = {
    config: pluginConfig,
    handler,
    isWhitelistModeActive,
    getWhitelistedGroups,
    isGroupWhitelisted
}