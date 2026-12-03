// cr: Abdul MD
// ───────── bratcewek ─────────
// Dipecah se plugins/sticker/brat.js (pehle digabung ke sath feature doosra mein ek file)

import { config, te, wrapPlugin, oneCommand } from '../../lib/engine/plugins.js'

const _bratcewek = (() => {
const pluginConfig = {
    name: 'bratcewek',
    alias: [],
    category: 'sticker',
    description: 'Bana raha sticker brat',
    usage: '.bratcewek <text>',
    example: '.bratcewek Hai tamam',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true
}

async function handler(m, { sock }) {
    const text = m.args.join(' ')
    if (!text) {
        return m.reply(`🖼️ *ʙʀᴀᴛ cᴇᴡᴇᴋ sᴛɪᴄᴋᴇʀ*\n\n> Text likhein\n\n\`Misaal: ${m.prefix}bratcewek Hai sab\``)
    }

    m.react('🕕')

    try {
        const url = `https://api.deline.web.id/maker/cewekbrat?text=${encodeURIComponent(text)}`
        await sock.sendImageAsSticker(m.chat, url, m, {
            packname: config.sticker.packname,
            author: config.sticker.author
        })
        m.react('✅')
    } catch (error) {
        m.react('☢')
        m.reply(te(m.prefix, m.command, m.pushName))
    }
}

const __plugin = wrapPlugin(pluginConfig, handler)

  return __plugin
})()

_bratcewek.tags = ['sticker']   // category menu (pehle se mergePlugins)

// ek command = naam file
_bratcewek.limit = true
export default oneCommand(_bratcewek, 'bratcewek')
