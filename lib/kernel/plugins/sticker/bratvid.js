// cr: Abdul MD
// ───────── bratvid ─────────
// Dipecah se plugins/sticker/brat.js (pehle digabung ke sath feature doosra mein ek file)

import { config, te, wrapPlugin, oneCommand } from '../../lib/engine/plugins.js'
import fs from 'fs'
import path from 'path'
import os from 'os'
import { bratVid } from 'brat-canvas/video'

const _bratvid = (() => {
const pluginConfig = {
    name: 'bratvid',
    alias: [],
    category: 'sticker',
    description: 'Bana raha sticker brat animated',
    usage: '.bratvid <text>',
    example: '.bratvid Hai tamam',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 15,
    energi: 1,
    isEnabled: true
}

async function handler(m, { sock }) {
    const text = m.args.join(' ')
    if (!text) {
        return m.reply(`🎬 *ʙʀᴀᴛ ᴀɴɪᴍᴀᴛᴇᴅ*\n\n> Text likhein\n\n\`Misaal: ${m.prefix}bratvid Hai sab\``)
    }

    m.react('🕕')

    try {
        const tempFile = path.join(os.tmpdir(), `brat-${Date.now()}.webp`)
        const url = await bratVid(text, {
            outputFormat: 'mp4',
        })
        await fs.promises.writeFile(tempFile, url)
        await sock.sendVideoAsSticker(m.chat, tempFile, m, {
            packname: config.sticker.packname,
            author: config.sticker.author
        })
        await fs.promises.unlink(tempFile)
        m.react('✅')
    } catch (error) {
        m.react('☢')
        m.reply(te(m.prefix, m.command, m.pushName))
    }
}

const __plugin = wrapPlugin(pluginConfig, handler)

  return __plugin
})()

_bratvid.tags = ['sticker']   // category menu (pehle se mergePlugins)

// ek command = naam file
_bratvid.limit = true
export default oneCommand(_bratvid, 'bratvid')
