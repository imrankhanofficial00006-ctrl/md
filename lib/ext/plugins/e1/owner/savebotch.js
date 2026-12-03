// cr: Abdul MD
const { getDatabase } = require("../../../src/lib/database.js")

const pluginConfig = {
    name: 'savebotch',
    alias: ['sbc', 'wlchannel', 'channelwl'],
    category: 'owner',
    description: 'Register karein Channel (channel) khaas taake bot sakta hai istemal hota hai mein situ agarche mode onlygc on, plus Option owner-only per Channel',
    usage: '.savebotch <add/del/list/ownerOnly> [jid/link Channel] [on/off]',
    example: '.savebotch add https://whatsapp.com/channel/0029VaXXXXXXXXXXXXXX',
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true
}

const FOOTER =
    `✦✦✦✦✦✦✦✦✦✦✦✦✦✦✦\n` +
    `🌸 savebotch • Abdul MD\n` +
    `「 推しの子 」`

function getRegisteredChannels(db) {
    return db.setting('savebotchChannels') || []
}

// istemal hota hai se external (handler.js checkMode) banayein check karein kya JID Channel ye allowed
function isRegisteredChannel(jid) {
    if (!jid) return false
    const db = getDatabase()
    const channels = getRegisteredChannels(db)
    return channels.some(c => c.jid === jid)
}

// istemal hota hai se external (handler.js checkMode) banayein check karein kya Channel ye mein-set owner-only
function isChannelOwnerOnly(jid) {
    if (!jid) return false
    const db = getDatabase()
    const channels = getRegisteredChannels(db)
    const ch = channels.find(c => c.jid === jid)
    return !!(ch && ch.ownerOnly)
}

// accept JID seedha Ya link whatsapp.com/channel/xxxx / wa.me/channel/xxxx
// istemal karein Function default fork vx: sock.cekIDSaluran(url) -> string JSON metadata
async function resolveChannel(input, sock) {
    if (!input) return null

    if (input.endsWith('@newsletter')) {
        return { jid: input, name: null }
    }

    const isLink = input.includes('whatsapp.com/channel/') || input.includes('wa.me/channel/')
    if (isLink) {
        try {
            const raw = await sock.cekIDSaluran(input)
            const meta = JSON.parse(raw)
            if (!meta?.id) return null
            return { jid: meta.id, name: meta.name || null }
        } catch (e) {
            console.warn('[savebotch] nakaam resolve link Channel:', e.message)
            return null
        }
    }

    return null
}

// helper: resolve target jid se argumen (link/jid) ya fallback ke channel waqt ye
async function resolveTargetJid(input, m, sock) {
    let targetJid = input
    if (targetJid && !targetJid.endsWith('@newsletter')) {
        const resolved = await resolveChannel(targetJid, sock)
        targetJid = resolved?.jid || targetJid
    }
    if (!targetJid) targetJid = m.isChannel ? m.chat : ''
    return targetJid
}

async function handler(m, { sock }) {
    const db = getDatabase()
    const sub = (m.args[0] || '').toLowerCase()
    const arg = m.args[1] || ''
    let channels = getRegisteredChannels(db)

    if (sub === 'add') {
        let resolved = null

        if (arg) {
            resolved = await resolveChannel(arg, sock)
            if (!resolved) {
                return m.reply(
                    `『 💔 *Nakaam Resolve Channel* 』\n\n` +
                    `> Link/JID nahi valid ya nakaam taken metadatanya.\n` +
                    `> Pastiin link-nya format: \`https://whatsapp.com/channel/xxxxx\`\n` +
                    `> ya JID seedha: \`120363xxxxx@newsletter\`\n\n${FOOTER}`
                )
            }
        } else if (m.isChannel) {
            resolved = { jid: m.chat, name: null }
        } else {
            return m.reply(
                `『 📌 *Method Istemal karein* 』\n\n` +
                `Aap nahi dobara mein Channel, aur nahi dein link/JID.\n\n` +
                `✨ *Misaal:*\n` +
                `\`${m.prefix}savebotch add https://whatsapp.com/channel/0029VaXXXXXXXXXXXXXX\`\n\n${FOOTER}`
            )
        }

        if (channels.some(c => c.jid === resolved.jid)) {
            return m.reply(`『 ⚠️ *Ho chuka Registered* 』\n\n> Channel *${resolved.name || resolved.jid}* ho chuka maujood hai mein savebotch.\n\n${FOOTER}`)
        }

        channels.push({ jid: resolved.jid, name: resolved.name, addedAt: new Date().toISOString(), ownerOnly: false })
        db.setting('savebotchChannels', channels)
        m.react('✅')
        return m.reply(
            `『 ✅ *Channel Registered* 』\n\n` +
            `> 📌 Naam: *${resolved.name || 'Unknown'}*\n` +
            `> 🆔 JID: \`${resolved.jid}\`\n\n` +
            `💖 Bot abhi sakta hai istemal hota hai mein Channel ye agarche mode onlygc on~\n\n${FOOTER}`
        )
    }

    if (sub === 'del' || sub === 'remove') {
        let targetJid = arg
        if (targetJid && !targetJid.endsWith('@newsletter')) {
            const resolved = await resolveChannel(targetJid, sock)
            targetJid = resolved?.jid || targetJid
        }
        if (!targetJid) targetJid = m.isChannel ? m.chat : ''

        if (!targetJid) {
            return m.reply(`『 💔 *Kam Info* 』\n\n> Dein JID/link Channel jo chahte hain delete kiya gaya.\n\n${FOOTER}`)
        }
        const before = channels.length
        channels = channels.filter(c => c.jid !== targetJid)
        if (channels.length === before) {
            return m.reply(`『 ⚠️ *Nahi Mila* 』\n\n> Channel wo nahi maujood hai mein list savebotch.\n\n${FOOTER}`)
        }
        db.setting('savebotchChannels', channels)
        m.react('✅')
        return m.reply(`『 ✅ *Kamyab Delete kiya gaya* 』\n\n> Channel \`${targetJid}\` ho chuka delete kiya gaya se savebotch.\n\n${FOOTER}`)
    }

    if (sub === 'owneronly') {
        const action = arg.toLowerCase()
        if (action !== 'on' && action !== 'off') {
            return m.reply(
                `『 📌 *Method Istemal karein* 』\n\n` +
                `\`${m.prefix}savebotch ownerOnly on/off [jid/link]\`\n\n` +
                `> Agar dipanggil se mein Channel baghair jid/link, automatic istemal karein Channel ye.\n` +
                `> Agar on, sirf owner jo sakta hai use bot mein Channel wo (member doosra nahi sakta hai).\n\n${FOOTER}`
            )
        }

        const targetInput = m.args[2] || ''
        const targetJid = await resolveTargetJid(targetInput, m, sock)

        if (!targetJid) {
            return m.reply(`『 💔 *Kam Info* 』\n\n> Dein JID/link Channel jo chahte hain mein-set, ya jalanin command ye se mein salurannya.\n\n${FOOTER}`)
        }

        const idx = channels.findIndex(c => c.jid === targetJid)
        if (idx === -1) {
            return m.reply(`『 ⚠️ *Nahi Mila* 』\n\n> Channel wo abhi nahi Registered mein savebotch.\n> Daftarin pehle use \`${m.prefix}savebotch add\`.\n\n${FOOTER}`)
        }

        channels[idx].ownerOnly = action === 'on'
        db.setting('savebotchChannels', channels)
        m.react('✅')
        return m.reply(
            `『 ✅ *Owner-Only ${action === 'on' ? 'Enabled' : 'Turned OFF'}* 』\n\n` +
            `> 📌 Channel: *${channels[idx].name || channels[idx].jid}*\n` +
            `> ${action === 'on' ? '🔒 Sirf owner jo sakta use bot mein Channel ye abhi.' : '🔓 Tamam log sakta use bot dobara mein Channel ye.'}\n\n${FOOTER}`
        )
    }

    if (sub === 'list') {
        if (!channels.length) {
            return m.reply(`『 📋 *List Khali* 』\n\n> Abhi nahi maujood hai Channel jo Registered mein savebotch.\n\n${FOOTER}`)
        }
        const list = channels
            .map((c, i) => {
                const lockTag = c.ownerOnly ? ' 🔒 _(owner only)_' : ''
                return `${i + 1}. ${c.name ? `*${c.name}*${lockTag}\n   ${c.jid}` : `${c.jid}${lockTag}`}`
            })
            .join('\n')
        return m.reply(`『 📋 *Channel Registered* 』\n\n${list}\n\n${FOOTER}`)
    }

    return m.reply(
        `『 🌸 *SAVEBOTCH* 🌸 』\n` +
        `✦✦✦✦✦✦✦✦✦✦✦✦✦✦✦\n\n` +
        `✨ *Istemal ka tareeqa:*\n` +
        `• \`${m.prefix}savebotch add [link/jid]\` — register karein Channel\n` +
        `• \`${m.prefix}savebotch del [link/jid]\` — delete karein Channel\n` +
        `• \`${m.prefix}savebotch list\` — dekhein sab Channel Registered\n` +
        `• \`${m.prefix}savebotch ownerOnly on/off [link/jid]\` — batasi Channel sirf banayein owner\n\n` +
        `💫 *Misaal:*\n` +
        `\`${m.prefix}savebotch add https://whatsapp.com/channel/0029VaXXXXXXXXXXXXXX\`\n\n` +
        `✦✦✦✦✦✦✦✦✦✦✦✦✦✦✦\n` +
        `> 💖 Ai Ready jagain Channel aap~ 🌸`
    )
}

module.exports = {
    config: pluginConfig,
    handler,
    isRegisteredChannel,
    isChannelOwnerOnly
}