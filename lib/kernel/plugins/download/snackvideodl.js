// cr: Abdul MD
// ───────── snackvideodl ─────────
// Dipecah se plugins/download/video.js (pehle digabung ke sath feature doosra mein ek file)

import { te, wrapPlugin, oneCommand } from '../../lib/engine/plugins.js'
import { snackvideo } from 'btch-downloader'

const _snackvideodl = (() => {
const pluginConfig = {
    name: 'snackvideodl',
    alias: [],
    category: 'download',
    description: 'Download video SnackVideo',
    usage: '.snackvideodl <url>',
    example: '.snackvideodl https://www.snackvideo.com/@xxx/video/xxx',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true
}

async function handler(m, { sock }) {
    const url = m.text?.trim()

    if (!url) {
        return m.reply(
            `⚠️ *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ*\n\n` +
            `> \`${m.prefix}snackvideodl <url>\`\n\n` +
            `> Misaal:\n` +
            `> \`${m.prefix}snackvideodl https://www.snackvideo.com/@xxx/video/xxx\``
        )
    }

    if (!url.match(/snackvideo\.com/i)) {
        return m.reply(`❌ URL ghalat hai. Istemal karein link SnackVideo.`)
    }

    await m.react('🕕')

    try {
        const data = await snackvideo(url)

        if (!data?.status || !data?.result?.videoUrl) {
            return m.reply(`❌ Nakaam fetch kar raha hai video. Koshish karein link doosra.`)
        }

        const result = data.result

        await sock.sendMedia(m.chat, result.videoUrl, null, m, {
            type: 'video',
            contextInfo: {
                forwardingScore: 99,
                isForwarded: true
            }
        })
    } catch (err) {
        return m.reply(te(m.prefix, m.command, m.pushName))
    }
}

const __plugin = wrapPlugin(pluginConfig, handler)

  return __plugin
})()

_snackvideodl.tags = ['download']   // category menu (pehle se mergePlugins)

// ek command = naam file
_snackvideodl.limit = true
export default oneCommand(_snackvideodl, 'snackvideodl')
