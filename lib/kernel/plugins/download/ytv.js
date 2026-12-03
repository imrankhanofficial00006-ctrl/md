// cr: Abdul MD
// ───────── ytv ─────────
// Fixed: ytmp4 command added, reliable API with audio+video merge

import axios from 'axios'
import { wrapClassic, oneCommand } from '../../lib/engine/plugins.js'

const _yta = (() => {

let handler = async (m, { conn, usedPrefix, command, args }) => {
    const url = args[0]
    if (!url) {
        return m.reply(`\n• ${usedPrefix}ytmp3 <url>\n• ${usedPrefix}ytmp4 <url>`)
    }

    const isAudio = command.includes('mp3') || command === 'yta'

    await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } })

    // Try API 1: yt5s / cobalt style
    async function tryApi1(url, isAudio) {
        const type = isAudio ? 'mp3' : 'mp4'
        const { data } = await axios.get(
            `https://yt5s.io/api/ajaxSearch/index`,
            {
                params: { q: url, vt: type },
                timeout: 30000,
                headers: { 'User-Agent': 'Mozilla/5.0' }
            }
        )
        const links = data?.links
        if (!links) throw new Error('No links from yt5s')
        const formats = isAudio ? links.mp3 : links.mp4
        const best = Object.values(formats || {})[0]
        if (!best?.url) throw new Error('No download URL')
        return { url: best.url, title: data.title }
    }

    // Try API 2: youtubedl.siputzx with merge type
    async function tryApi2(url, isAudio) {
        const type = isAudio ? 'audio' : 'merge'
        const apiBase = 'https://youtubedl.siputzx.my.id'
        const { data: initialResponse } = await axios.get(`${apiBase}/download`, {
            params: { url, type, apikey: 'nbteam' },
            timeout: 30000
        })

        let finalData = initialResponse
        let attempts = 0
        while (finalData.status !== 'completed' && attempts < 15) {
            await new Promise(resolve => setTimeout(resolve, 3000))
            const { data: checkData } = await axios.get(`${apiBase}/download`, {
                params: { url, type, apikey: 'nbteam' },
                timeout: 20000
            })
            finalData = checkData
            attempts++
            if (finalData.status === 'error') throw new Error('API2 error')
        }
        if (finalData.status !== 'completed') throw new Error('Timeout')
        return { url: `${apiBase}${finalData.fileUrl}`, title: finalData.title }
    }

    // Try API 3: izuka api
    async function tryApi3(url, isAudio) {
        const endpoint = isAudio
            ? `https://my.izuka-api.xyz/api/downloader/ytmp3?url=${encodeURIComponent(url)}`
            : `https://my.izuka-api.xyz/api/downloader/ytmp4?url=${encodeURIComponent(url)}`
        const { data } = await axios.get(endpoint, { timeout: 60000 })
        const dl = data?.result?.download_url
        const title = data?.result?.title
        if (!dl) throw new Error('No URL from izuka')
        return { url: dl, title }
    }

    let result = null
    for (const tryFn of [tryApi3, tryApi2]) {
        try {
            result = await tryFn(url, isAudio)
            if (result?.url) break
        } catch (e) {
            console.log('[YTV] API nakaam, trying next:', e.message)
        }
    }

    if (!result?.url) {
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } })
        return m.reply('❌ Nakaam to download. Baad mein dobara koshish karein or use a different link.')
    }

    if (isAudio) {
        await conn.sendMessage(m.chat, {
            audio: { url: result.url },
            mimetype: 'audio/mpeg',
            fileName: `${result.title || 'audio'}.mp3`
        }, { quoted: m })
    } else {
        await conn.sendMessage(m.chat, {
            video: { url: result.url },
            mimetype: 'video/mp4',
            caption: result.title || ''
        }, { quoted: m })
    }

    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })
}

handler.help = ['ytmp3 <url>', 'ytmp4 <url>']
handler.tags = ['download']
handler.command = ['ytv', 'ytmp4', 'ytmp3v']
handler.limit = true

const __plugin = wrapClassic(handler)

  return __plugin
})()

_yta.tags = ['download']

export default oneCommand(_yta, 'ytv')
