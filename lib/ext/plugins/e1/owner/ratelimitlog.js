// cr: Abdul MD
const fs = require('fs')
const path = require('path')

const pluginConfig = {
    name: 'ratelimitlog',
    alias: ['ratelimit', 'rll', 'spamlog'],
    category: 'owner',
    description: 'Monitor user jo spam command taur par global, ke sath auto-warning & auto-mute temporary',
    usage: '.ratelimitlog [list|reset <user>|unmute <user>|set <maxCmd> <windowSec> <muteSec>]',
    example: '.ratelimitlog list',
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 0,
    energi: 0,
    isEnabled: true
}

// ── Config default (sakta hai tabdeel kiya gaya via .ratelimitlog set) ────────────────────
const STATE_FILE = path.join(process.cwd(), 'database', 'ratelimitlog.json')

let settings = {
    maxCommands: 8,     // Max command
    windowSec: 10,      // mein X second
    muteSec: 60,        // auto-mute temporary dauran X second
    warnThreshold: 0.7, // dein warning mein X% se maxCommands
}

function loadState() {
    try {
        if (fs.existsSync(STATE_FILE)) {
            const data = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'))
            if (data.settings) settings = { ...settings, ...data.settings }
            return data
        }
    } catch {}
    return { settings, log: [] }
}

function saveState(extra = {}) {
    try {
        const dir = path.dirname(STATE_FILE)
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
        const current = loadState()
        fs.writeFileSync(STATE_FILE, JSON.stringify({ ...current, settings, ...extra }, null, 2), 'utf8')
    } catch {}
}

loadState()

// ── In-memory tracker per user (global, lintas group/chat) ──────────────────────
// Map<senderJid, { timestamps: number[], warned: boolean, mutedUntil: number, totalFlags: number, lastCommand: string }>
const userTracker = new Map()

// ── Log histori user jo kabhi kena flag (banayein .ratelimitlog list) ───────────
const flagLog = [] // { sender, command, chat, time, action }
const MAX_FLAG_LOG = 100

function getEntry(sender) {
    let entry = userTracker.get(sender)
    if (!entry) {
        entry = { timestamps: [], warned: false, mutedUntil: 0, totalFlags: 0, lastCommand: null }
        userTracker.set(sender, entry)
    }
    return entry
}

function pushFlagLog(data) {
    flagLog.unshift({ ...data, time: Date.now() })
    if (flagLog.length > MAX_FLAG_LOG) flagLog.pop()
}

/**
 * Middleware — dipanggil mein handler.js pehle eksekusi command.
 * Return true agar user zaroori diblok (ho raha muted / kena auto-mute naya).
 * Return false agar Safe continue karein.
 *
 * @param {Object} m - serialized message
 * @param {Object} sock
 * @param {Object} db
 * @returns {Promise<boolean>}
 */
async function checkRateLimit(m, sock, db) {
    if (m.isOwner || m.isPartner) return false
    if (!m.isCommand) return false

    const sender = m.sender
    const now = Date.now()
    const entry = getEntry(sender)

    // ── Check karein kya ho raha mein Period mute ───────────────────────────────────────
    if (entry.mutedUntil > now) {
        const remaining = Math.ceil((entry.mutedUntil - now) / 1000)
        // Sirf dein notif sesekali taake ga spam back
        if (!entry._lastMuteNotif || now - entry._lastMuteNotif > 10000) {
            entry._lastMuteNotif = now
            await m.reply(
                `🔇 *ʀᴀᴛᴇ ʟɪᴍɪᴛ ᴀᴋᴛɪꜰ~*\n\n` +
                `Eeh~ aap kecepetan bohot bhejein command ye! 😳\n` +
                `Intezar karein *${remaining} second* dobara ya pehle koshish karein dobara~ 🌸`
            ).catch(() => {})
        }
        return true
    }

    // ── Clean karein timestamp bahar window ──────────────────────────────────────
    const windowMs = settings.windowSec * 1000
    entry.timestamps = entry.timestamps.filter(t => now - t < windowMs)
    entry.timestamps.push(now)
    entry.lastCommand = m.command

    const count = entry.timestamps.length
    const warnAt = Math.ceil(settings.maxCommands * settings.warnThreshold)

    // ── Kena limit → auto-mute temporary ────────────────────────────────────────
    if (count >= settings.maxCommands) {
        entry.mutedUntil = now + settings.muteSec * 1000
        entry.timestamps = []
        entry.warned = false
        entry.totalFlags = (entry.totalFlags || 0) + 1
        entry._lastMuteNotif = now

        pushFlagLog({
            sender,
            command: m.command,
            chat: m.chat,
            action: 'mute',
            count,
        })

        await m.reply(
            `🚨 *ᴛᴇʀᴅᴇᴛᴇᴋsɪ sᴘᴀᴍ!*\n\n` +
            `Aap bhejein *${count} command* mein *${settings.windowSec} second*~\n` +
            `Ai bisu-in aap temporary dauran *${settings.muteSec} second* ya, taake agak chill pehle~ 😅\n\n` +
            `> 🌸 Sukoon sirf, ye sirf temporary kyun~`
        ).catch(() => {})

        return true
    }

    // ── Mendekati limit → dein warning bohot ──────────────────────────────────
    if (count >= warnAt && !entry.warned) {
        entry.warned = true

        pushFlagLog({
            sender,
            command: m.command,
            chat: m.chat,
            action: 'warn',
            count,
        })

        await m.reply(
            `⚠️ *ᴘᴇʀɪɴɢᴀᴛᴀɴ~*\n\n` +
            `Hee~ aap ho chuka bhejein *${count} command* mein *${settings.windowSec} second* lho!\n` +
            `Agar pahunch gaya *${settings.maxCommands}x*, Ai bakal bisu-in aap temporary ya~ 🌸`
        ).catch(() => {})
    }

    // Reset flag warning agar ho chuka agak longgar dobara
    if (count < warnAt) entry.warned = false

    return false
}

// ── Handler command owner ───────────────────────────────────────────────────────
const handler = async (m, { db }) => {
    const sub = (m.args?.[0] || 'list').toLowerCase()

    // ── .ratelimitlog list ────────────────────────────────────────────────────────
    if (sub === 'list' || sub === '') {
        if (flagLog.length === 0) {
            return m.reply(
                `📋 *ʀᴀᴛᴇ ʟɪᴍɪᴛ ʟᴏɢ*\n\n` +
                `> Abhi nahi maujood hai user jo kena flag~ Safe sab! 💖\n\n` +
                `*sᴇᴛᴛɪɴɢ sᴀᴀᴛ ɪɴɪ:*\n` +
                `> Max ${settings.maxCommands} command / ${settings.windowSec}s → mute ${settings.muteSec}s`
            )
        }

        let txt = `📋 *ʀᴀᴛᴇ ʟɪᴍɪᴛ ʟᴏɢ* (Latest ${Math.min(flagLog.length, 10)})\n\n`

        for (const entry of flagLog.slice(0, 10)) {
            const num = entry.sender.split('@')[0]
            const time = new Date(entry.time).toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta' })
            const icon = entry.action === 'mute' ? '🔇' : '⚠️'
            txt += `${icon} *@${num}* — \`${entry.command}\` (${entry.count}x) di ${time}\n`
        }

        // Summary user jo ho raha muted
        const mutedNow = []
        const now = Date.now()
        for (const [sender, e] of userTracker) {
            if (e.mutedUntil > now) {
                mutedNow.push({ sender, remaining: Math.ceil((e.mutedUntil - now) / 1000) })
            }
        }

        if (mutedNow.length) {
            txt += `\n🔇 *sᴇᴅᴀɴɢ ᴅɪᴍᴜᴛᴇ:*\n`
            for (const u of mutedNow) {
                txt += `> @${u.sender.split('@')[0]} — Remaining ${u.remaining}s\n`
            }
        }

        txt += `\n*sᴇᴛᴛɪɴɢ:* Max ${settings.maxCommands} cmd / ${settings.windowSec}s → mute ${settings.muteSec}s`

        return m.reply(txt, { mentions: [...flagLog.slice(0, 10).map(e => e.sender), ...mutedNow.map(u => u.sender)] })
    }

    // ── .ratelimitlog reset <user> ────────────────────────────────────────────────
    if (sub === 'reset') {
        let target = m.args[1]
        if (m.quoted) target = m.quoted.sender
        if (m.mentionedJid?.length) target = m.mentionedJid[0]

        if (!target) {
            return m.reply(`⚠️ Tag/reply user, ya masukin nomornya~\n> \`.ratelimitlog reset 628xxx\``)
        }

        target = target.replace(/[^0-9]/g, '') + '@s.whatsapp.net'

        if (userTracker.has(target)) {
            userTracker.delete(target)
            return m.reply(`✅ Rate limit ke liye @${target.split('@')[0]} ho chuka direset~ 🌸`, { mentions: [target] })
        }
        return m.reply(`> User wo nahi maujood hai mein tracker kyun~`)
    }

    // ── .ratelimitlog unmute <user> ───────────────────────────────────────────────
    if (sub === 'unmute') {
        let target = m.args[1]
        if (m.quoted) target = m.quoted.sender
        if (m.mentionedJid?.length) target = m.mentionedJid[0]

        if (!target) {
            return m.reply(`⚠️ Tag/reply user, ya masukin nomornya~\n> \`.ratelimitlog unmute 628xxx\``)
        }

        target = target.replace(/[^0-9]/g, '') + '@s.whatsapp.net'
        const entry = userTracker.get(target)

        if (!entry || entry.mutedUntil <= Date.now()) {
            return m.reply(`> User wo nahi ho raha dimute kyun~`)
        }

        entry.mutedUntil = 0
        entry.timestamps = []
        entry.warned = false

        return m.reply(`✅ @${target.split('@')[0]} ho chuka dibebaskan se mute~ 💖`, { mentions: [target] })
    }

    // ── .ratelimitlog set <maxCmd> <windowSec> <muteSec> ─────────────────────────
    if (sub === 'set') {
        const maxCmd = parseInt(m.args[1])
        const windowSec = parseInt(m.args[2])
        const muteSec = parseInt(m.args[3])

        if (!maxCmd || !windowSec || !muteSec) {
            return m.reply(
                `⚠️ *ꜰᴏʀᴍᴀᴛ sᴀʟᴀʜ~*\n\n` +
                `> \`.ratelimitlog set <maxCmd> <windowSec> <muteSec>\`\n\n` +
                `*ᴄᴏɴᴛᴏʜ:*\n` +
                `> \`.ratelimitlog set 8 10 60\`\n` +
                `> (Max 8 command mein 10 second, agar zyada → mute 60 second)\n\n` +
                `*sᴇᴛᴛɪɴɢ sᴀᴀᴛ ɪɴɪ:*\n` +
                `> ${settings.maxCommands} cmd / ${settings.windowSec}s → mute ${settings.muteSec}s`
            )
        }

        settings.maxCommands = maxCmd
        settings.windowSec = windowSec
        settings.muteSec = muteSec
        saveState()

        return m.reply(
            `✅ *sᴇᴛᴛɪɴɢ ᴅɪᴜʙᴀʜ~*\n\n` +
            `> Max command: *${maxCmd}*\n` +
            `> Window: *${windowSec}s*\n` +
            `> Duration mute: *${muteSec}s*`
        )
    }

    return m.reply(
        `🚦 *ʀᴀᴛᴇ ʟɪᴍɪᴛ ᴍᴏɴɪᴛᴏʀ*\n\n` +
        `╭┈┈⬡「 📋 *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ* 」\n` +
        `┃ \`.ratelimitlog list\`            — dekhein log & user jo dimute\n` +
        `┃ \`.ratelimitlog reset <user>\`    — reset tracker user\n` +
        `┃ \`.ratelimitlog unmute <user>\`   — bebasin se mute manual\n` +
        `┃ \`.ratelimitlog set <a> <b> <c>\` — tabdeel karein threshold\n` +
        `╰┈┈┈┈┈┈┈┈⬡\n\n` +
        `*sᴇᴛᴛɪɴɢ sᴀᴀᴛ ɪɴɪ:*\n` +
        `> Max ${settings.maxCommands} command / ${settings.windowSec}s → auto-mute ${settings.muteSec}s\n\n` +
        `> 💡 Farq se \`.slowmode\` jo per-group, ye ngecek per-user *global* lintas chat~`
    )
}

module.exports = {
    config: pluginConfig,
    handler,
    checkRateLimit,
}