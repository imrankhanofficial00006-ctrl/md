// cr: Abdul MD
import axios from 'axios'
import yts from 'yt-search'
import { ytdl, fallbackToMp3Buffer } from '../../lib/services/scraper.js'
import { wrapClassic, oneCommand } from '../../lib/engine/plugins.js'

const MAX_BYTES = 100 * 1024 * 1024

const isYtUrl = s => /(?:youtube\.com|youtu\.be)/i.test(s)

const ytId = url => {
    const m = String(url).match(/(?:youtu\.be\/|v=|\/shorts\/|\/embed\/)([\w-]{11})/)
    return m ? m[1] : null
}

const fmtNum = n => new Intl.NumberFormat('id-ID').format(Number(n) || 0)

// talash karein video: se link (lein id) ya se Word key
async function findVideo(query) {
    if (isYtUrl(query)) {
        const id = ytId(query)
        if (!id) throw new Error('Link YouTube ghalat hai')
        const v = await yts({ videoId: id })
        if (!v) throw new Error('Video nahi mila')
        return {
            videoId: id,
            url: `https://youtu.be/${id}`,
            title: v.title,
            author: v.author?.name || '-',
            timestamp: v.timestamp || '-',
            views: v.views,
            thumbnail: v.thumbnail
        }
    }

    const res = await yts(query)
    const v = res?.videos?.[0]
    if (!v) throw new Error('Gana nahi mila')
    return {
        videoId: v.videoId,
        url: v.url,
        title: v.title,
        author: v.author?.name || '-',
        timestamp: v.timestamp || '-',
        views: v.views,
        thumbnail: v.thumbnail
    }
}

// ───────── download karein audio ─────────
// BUG Purana: fallbackToMp3Buffer() dikasih link YouTube (Page HTML), nahi hai link file audio,
// toh ffmpeg hamesha nakaam ("Command nakaam: ffmpeg -y -i ...ytfb_xxx.bin"). Abhi fallback
// sirf istemal hota hai ke liye link file audio nateeja API, aur har Source tried ek-ek.

// check karein fill karein file sahi-sahi audio (nahi hai HTML / JSON error)
function sniffAudio(buf) {
    if (!Buffer.isBuffer(buf) || buf.length < 12) return null
    if (buf.toString('latin1', 0, 3) === 'ID3') return 'mp3'
    if (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0) return 'mp3'
    if (buf.toString('latin1', 4, 8) === 'ftyp') return 'mp4'
    if (buf.toString('latin1', 0, 4) === 'OggS') return 'ogg'
    if (buf.toString('latin1', 0, 4) === 'RIFF') return 'wav'
    if (buf.toString('latin1', 0, 4) === 'fLaC') return 'flac'
    if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) return 'webm'
    return null
}

// list Source link audio (urut se jo sab se tez)
async function* audioSources(url) {
    try {
        const { data } = await axios.get(
            `https://my.izuka-api.xyz/api/downloader/ytmp3?url=${encodeURIComponent(url)}`,
            { timeout: 60000 }
        )
        const dl = data?.result?.download_url || data?.result?.download
        if (dl) yield { name: 'izuka', dl }
    } catch (e) {
        console.error('[PLAYHAIMIYA] izuka:', e.message)
    }

    try {
        const r = await ytdl(url, 'mp3')
        if (r?.status && r?.dl) yield { name: 'ytdl', dl: r.dl }
        else console.error('[PLAYHAIMIYA] ytdl:', r?.mess || 'maujood nahi hai link')
    } catch (e) {
        console.error('[PLAYHAIMIYA] ytdl:', e.message)
    }
}

async function fetchBuffer(dl) {
    const res = await axios.get(dl, {
        responseType: 'arraybuffer',
        timeout: 120000,
        maxContentLength: MAX_BYTES,
        maxBodyLength: MAX_BYTES,
        headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/124.0 Mobile Safari/537.36' }
    })
    const type = String(res.headers['content-type'] || '').toLowerCase()
    if (type.includes('text/html') || type.includes('application/json')) {
        throw new Error('link download nahi hai file audio')
    }
    return Buffer.from(res.data)
}

async function getAudioBuffer(url) {
    const errors = []

    for await (const src of audioSources(url)) {
        try {
            const buf = await fetchBuffer(src.dl)
            if (buf.length < 10 * 1024) throw new Error('file bohot chota hai')

            const kind = sniffAudio(buf)
            if (kind === 'mp3') return buf

            // audio lekin nahi hai mp3 (m4a/webm/ogg/wagera) → convert ke zariye ffmpeg se LINK AUDIO-
            if (kind) {
                const mp3 = await fallbackToMp3Buffer(src.dl)
                if (mp3?.length > 10 * 1024) return Buffer.from(mp3)
            }
            throw new Error('fill karein file nahi hai audio')
        } catch (e) {
            console.error(`[PLAYHAIMIYA] ${src.name} gagal:`, e.message)
            errors.push(`${src.name}: ${String(e.message).slice(0, 60)}`)
        }
    }

    throw new Error('Sab Source download nakaam' + (errors.length ? ` (${errors.join('; ')})` : ''))
}

async function getThumb(video) {
    const urls = [
        video.videoId ? `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg` : null,
        video.thumbnail
    ].filter(Boolean)

    for (const u of urls) {
        try {
            const res = await axios.get(u, { responseType: 'arraybuffer', timeout: 15000 })
            const buf = Buffer.from(res.data)
            if (buf.length > 1000) return buf
        } catch {}
    }
    return null
}

let handler = async (m, { conn, text, usedPrefix, command }) => {
    const query = (text || '').trim()
    const p = usedPrefix || '.'

    if (!query) {
        return m.reply(
            `🎵 *PLAY ABDUL MD*\n\n` +
            `> Misaal: ${p}${command} multo\n` +
            `> Misaal: ${p}${command} https://youtube.com/watch?v=xxxxx`
        )
    }

    await m.react('🎧')

    try {
        await m.reply('🎵 *Abdul MD:* Darling~ dobara search karein lagunya ya... thora intezar karein 🦋')

        const video = await findVideo(query)

        await m.reply(
            `📥 *Download ho raha hai:* ${video.title}\n` +
            `⏱️ *Duration:* ${video.timestamp}\n\n` +
            `Intezar karein bentar dobara ya darling~`
        )

        const [audio, thumb] = await Promise.all([
            getAudioBuffer(video.url),
            getThumb(video)
        ])

        const caption =
            `🎵 *${video.title}*\n\n` +
            `👤 *Artist:* ${video.author}\n` +
            `⏱️ *Duration:* ${video.timestamp}\n` +
            `👁️ *Views:* ${fmtNum(video.views)}\n\n` +
            `🦋 *Abdul MD:* Mubarak enjoying darling~ mat bhool gaya play karein repeat agar pasand! 💕`

        if (thumb) {
            await conn.sendMessage(m.chat, { image: thumb, caption }, { quoted: m })
        } else {
            await m.reply(caption)
        }

        await conn.sendMessage(
            m.chat,
            {
                audio,
                mimetype: 'audio/mpeg',
                ptt: false,
                fileName: `${video.title}.mp3`
            },
            { quoted: m }
        )

        await m.react('✅')
    } catch (err) {
        console.error('[PlayHaimiya]', err)
        await m.react('❌')

        const msg = String(err?.message || err)

        if (msg.includes('getaddrinfo') || msg.includes('ENOTFOUND')) {
            return m.reply('❌ *Error:* Connection internet bermasalah, koshish karein dobara ya darling~ 🗿')
        }
        if (msg.toLowerCase().includes('signature')) {
            return m.reply('❌ *Error:* YouTube dobara update, koshish karein dobara baad mein ya darling~ 🦋')
        }
        if (/Command failed|ffmpeg/i.test(msg)) {
            return m.reply('❌ *Error:* Process karne mein nakami hui audio (Source download dobara bermasalah), koshish karein dobara baad mein ya darling~ 🦋')
        }
        return m.reply(`❌ *Error:* ${msg.substring(0, 150)}\n\n> Baad mein dobara koshish karein ya darling~`)
    }
}

handler.help = ['playhaimiya <judul lagu>']
handler.tags = ['download']
handler.command = ['playhaimiya', 'yp']
handler.limit = true

// bungkus taake m.react, conn, usedPrefix, wagera. Available (sama jaise play.js)
const __plugin = wrapClassic(handler)
__plugin.tags = ['download']

// ek command = naam file
export default oneCommand(__plugin, 'playhaimiya')