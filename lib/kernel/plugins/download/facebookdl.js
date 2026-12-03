// cr: Abdul MD
// ───────── facebookdl ─────────
// Dipecah se plugins/download/social.js (pehle digabung ke sath feature doosra mein ek file)

import { te, wrapPlugin, oneCommand } from '../../lib/engine/plugins.js'
import { fbdown } from '../../lib/services/scraper.js'

const _facebookdl = (() => {
const pluginConfig = {
    name: 'facebookdl',
    alias: [],
    category: 'download',
    description: 'Download video Facebook',
    usage: '.facebookdl <url>',
    example: '.facebookdl https://www.facebook.com/watch?v=xxx',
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
            `⚠️ *METHOD Istemal karein*\n\n` +
            `- \`${m.prefix}facebookdl <url>\`\n\n` +
            `*Contoh:*\n` +
            `- \`${m.prefix}facebookdl https://www.facebook.com/watch?v=xxx\``
        )
    }

    if (!url.match(/facebook\.com|fb\.watch|fb\.com/i)) {
        return m.reply(`❌ URL ghalat hai. Istemal karein link Facebook.`)
    }

    await m.react('🕕')

    try {
        const data = await fbdown(url)

        if (!data?.status || !data.result || !data.result.medias || data.result.medias.length === 0) {
            await m.react('❌')
            return m.reply(`❌ Nakaam fetch kar raha hai video. Koshish karein link doosra ya make sure karein postingan bersifat Public.\n\n_Catatan: System waqt ye abhi nahi supporting download Photo Facebook, sirf video._`)
        }

        // Find HD if available, else SD, else first item
        let video = data.result.medias.find(m => m.quality === "hd") ||
                    data.result.medias.find(m => m.quality === "sd") ||
                    data.result.medias[0];

        if (!video || !video.url) {
            await m.react('❌')
            return m.reply(`❌ Video nahi mila mein link wo.\n\n_Catatan: System waqt ye abhi nahi supporting download Photo Facebook, sirf video._`)
        }

        let caption = `🎥 *FACEBOOK DOWNLOADER*\n\n`
        caption += `*Unwan:* ${data.result.title || "Video Facebook"}\n`
        caption += `*Kualitas:* ${video.quality ? video.quality.toUpperCase() : "Normal"}\n`
        if (video.formattedSize) {
            caption += `*Ukuran:* ${video.formattedSize}\n`
        }
        caption += `\n_Catatan: Feature ye nahi mensupport postingan Photo._`

        await sock.sendMedia(m.chat, video.url, caption, m, {
            type: 'video',
            contextInfo: {
                forwardingScore: 99,
                isForwarded: true
            }
        })

        await m.react('✅')
    } catch (err) {
        await m.react('❌')
        return m.reply(te(m.prefix, m.command, m.pushName))
    }
}

const __plugin = wrapPlugin(pluginConfig, handler)

  return __plugin
})()

_facebookdl.tags = ['download']   // category menu (pehle se mergePlugins)

// ek command = naam file
_facebookdl.limit = true
export default oneCommand(_facebookdl, 'facebookdl')
