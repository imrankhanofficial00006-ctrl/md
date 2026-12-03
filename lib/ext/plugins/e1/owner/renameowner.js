// cr: Abdul MD
const { getDatabase } = require("../../../src/lib/database.js")
const config = require("../../../config.js")

const pluginConfig = {
    name: 'renameowner',
    alias: ['ownername', 'setownername'],
    category: 'owner',
    description: 'Rename naam owner — Owner Bunyadi sakta hai rename kaun sirf, Owner normal sirf diri khud',
    usage: '.renameowner <naam naya> | .renameowner @target <naam naya>',
    example: '.renameowner Budi Awesome',
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true
}

// ── Helper ────────────────────────────────────────────────────────────────────
function getConfigOwners() {
    return [].concat(config.owner?.number || [])
        .map(n => String(n).replace(/[^0-9]/g, ''))
        .filter(n => n.length >= 10)
}

function getDbOwners(db) {
    return (Array.isArray(db.data.owner) ? db.data.owner : [])
        .map(n => String(n).replace(/[^0-9]/g, ''))
        .filter(n => n.length >= 10)
}

function isOwnerUtama(number) {
    return getConfigOwners().includes(number)
}

function getOwnerPosition(number, db) {
    const configOwners = getConfigOwners()
    if (configOwners.includes(number)) return { type: 'utama', label: '👑 Owner Bunyadi' }
    const dbOwners = getDbOwners(db).filter(n => !configOwners.includes(n))
    const idx = dbOwners.indexOf(number)
    if (idx === -1) return null
    return { type: 'biasa', pos: idx + 1, label: `⭐ Owner ${idx + 1}` }
}

function getOwnerNames(db) {
    return db.setting('ownerNames') || {}
}

function setOwnerName(db, number, name) {
    const names = getOwnerNames(db)
    names[number] = name
    db.setting('ownerNames', names)
}

function getOwnerDisplayName(number, db) {
    const names  = getOwnerNames(db)
    const pos    = getOwnerPosition(number, db)
    const stored = names[number]

    // Fallback ke pushName se db.users (auto-saved har owner bhejein command)
    const userDb = db.getUser ? db.getUser(number + '@s.whatsapp.net') : null
    const waName = userDb?.name || null

    if (!pos) return stored || waName || number

    if (pos.type === 'utama') {
        return stored || waName || config.owner?.name || 'Owner Main'
    }

    // Owner normal: naam custom → naam WA → fallback Position
    return stored || waName || `Owner ${pos.pos}`
}

// ─────────────────────────────────────────────────────────────────────────────
async function handler(m, { sock }) {
    const db           = getDatabase()
    const senderNumber = m.sender.replace(/[^0-9]/g, '')
    const isUtama      = isOwnerUtama(senderNumber)

    // ── Resolve target ────────────────────────────────────────────────────────
    let targetNumber = senderNumber
    let nameInput    = m.text?.trim() || ''

    if (isUtama && (m.quoted || m.mentionedJid?.length)) {
        if (m.quoted) {
            targetNumber = m.quoted.sender?.replace(/[^0-9]/g, '') || senderNumber
        } else if (m.mentionedJid?.length) {
            targetNumber = m.mentionedJid[0].replace(/[^0-9]/g, '')
        }
        nameInput = nameInput.replace(/@\d+/g, '').trim()
    }

    // Validasi target hai owner
    const targetPos = getOwnerPosition(targetNumber, db)
    if (!targetPos) {
        return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> \`${targetNumber}\` nahi hai Bot Owner~`)
    }

    // ── Guard: Owner normal nahi sakta hai rename shakhs doosra ──────────────────────
    if (!isUtama && targetNumber !== senderNumber) {
        return m.reply(
            `❌ *ɢᴀɢᴀʟ*\n\n` +
            `> Aap sirf sakta hai rename khud khud~\n` +
            `> Ke liye rename owner doosra, zaroorat hai Access *Owner Bunyadi* 🌸`
        )
    }

    // ── Madad / info agar baghair naam ──────────────────────────────────────────
    if (!nameInput) {
        const currentName = getOwnerDisplayName(targetNumber, db)
        return m.reply(
            `✏️ *ʀᴇɴᴀᴍᴇ ᴏᴡɴᴇʀ*\n\n` +
            `╭┈┈⬡「 📋 *ɪɴꜰᴏ* 」\n` +
            `┃ 👤 ᴘᴏsɪsɪ: *${targetPos.label}*\n` +
            `┃ 📛 ɴᴀᴍᴀ sᴇᴋᴀʀᴀɴɢ: *${currentName}*\n` +
            `╰┈┈⬡\n\n` +
            `╭┈┈⬡「 📋 *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ* 」\n` +
            `┃ ◦ \`${m.prefix}renameowner <naam>\` — Rename diri khud\n` +
            (isUtama ? `┃ ◦ \`${m.prefix}renameowner @target <naam>\` — Rename owner doosra\n` : '') +
            `╰┈┈⬡\n\n` +
            `> _${isUtama
                ? 'Ke taur par Owner Main, Aap kar sakte hain rename kaun sirf~ 🌸'
                : 'Rename namamu sesuka Heart~ 🌸'}_`
        )
    }

    // ── Build naam final ──────────────────────────────────────────────────────
    const finalName = nameInput.trim()

    if (finalName.length > 50) {
        return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Naam bohot lamba hai~ Max 50 Character`)
    }

    const oldName = getOwnerDisplayName(targetNumber, db)
    setOwnerName(db, targetNumber, finalName)

    m.react('✅')
    return m.reply(
        `✅ *ɴᴀᴍᴀ ᴏᴡɴᴇʀ ᴅɪᴜʙᴀʜ* 🌸\n\n` +
        `╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ* 」\n` +
        `┃ 👤 ᴘᴏsɪsɪ: *${targetPos.label}*\n` +
        `┃ 📛 sᴇʙᴇʟᴜᴍ: *${oldName}*\n` +
        `┃ ✏️ sᴇsᴜᴅᴀʜ: *${finalName}*\n` +
        `╰┈┈⬡`,
        { mentions: [targetNumber + '@s.whatsapp.net'] }
    )
}

module.exports = {
    config: pluginConfig,
    handler,
    getOwnerDisplayName,
    getOwnerNames
}