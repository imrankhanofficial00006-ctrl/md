// cr: Abdul MD
const axios = require('axios')
const playdl = require('play-dl')
const { createDecipheriv } = require('crypto')
const { spawn } = require('child_process')
const fs = require('fs')
const os = require('os')
const path = require('path')

const pluginConfig = {
    name: 'ytmp4',
    alias: ['youtubemp4', 'ytvideo'],
    category: 'download',
    description: 'Download video/audio YouTube',
    usage: '.ytmp4 <url>',
    example: '.ytmp4 https://youtube.com/watch?v=xxx',
    cooldown: 20,
    energi: 2,
    isEnabled: true
}

const YOUTUBE_ID_REGEX = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|shorts\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/

function extractVideoId(url) {
    return String(url || '').match(YOUTUBE_ID_REGEX)?.[1] || null
}

function formatDuration(seconds) {
    if (!seconds) return 'Unknown'
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = seconds % 60
    if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    return `${m}:${String(s).padStart(2, '0')}`
}

// ── Validasi buffer video pehle processed ─────────────────────────────────
function isValidVideoBuffer(buffer) {
    if (!buffer || buffer.length < 50 * 1024) return false
    const head = buffer.subarray(0, 32).toString('hex')
    const isMp4 = buffer.subarray(4, 8).toString('ascii') === 'ftyp'
    const isWebm = head.startsWith('1a45dfa3')
    return isMp4 || isWebm
}

// ── Remux paksa ke H.264/AAC + faststart ────────────────────────────────────
// Ye fix bunyadi: file se savetube/play-dl/ytdl kabhi kabhi codec- (VP9/AV1) ya
// structure moov- nahi supported WA agarche container- valid mp4 — makanya lolos
// isValidVideoBuffer lekin Fixed "maujood hai Issue ke sath file video" waqt opened.
async function remuxVideoBuffer(buffer) {
    const tmpDir = os.tmpdir()
    const tag = `${Date.now()}_${Math.random().toString(36).slice(2)}`
    const inPath = path.join(tmpDir, `ytmp4_in_${tag}.tmp`)
    const outPath = path.join(tmpDir, `ytmp4_out_${tag}.mp4`)

    await fs.promises.writeFile(inPath, buffer)

    try {
        await new Promise((resolve, reject) => {
            const ff = spawn('ffmpeg', [
                '-y',
                '-i', inPath,
                '-c:v', 'libx264',
                '-preset', 'veryfast',
                '-crf', '23',
                '-c:a', 'aac',
                '-b:a', '128k',
                '-movflags', '+faststart',
                outPath
            ])
            let stderr = ''
            ff.stderr.on('data', (d) => { stderr += d.toString() })
            ff.on('error', (err) => reject(new Error(`ffmpeg nahi sakta hai executed (shayad abhi nahi terinstall): ${err.message}`)))
            ff.on('close', (code) => {
                if (code !== 0) return reject(new Error(`ffmpeg exit code ${code}: ${stderr.slice(-500)}`))
                resolve()
            })
        })

        const out = await fs.promises.readFile(outPath)
        if (out.length < 10 * 1024) throw new Error('Nateeja remux bohot chota hai, possibility nakaam')
        return out
    } finally {
        fs.promises.unlink(inPath).catch(() => {})
        fs.promises.unlink(outPath).catch(() => {})
    }
}

// ── Retry helper ─────────────────────────────────────────────────────────
async function withRetry(fn, { retries = 3, delayMs = 2000, label = '' } = {}) {
    let lastError
    for (let i = 1; i <= retries; i++) {
        try {
            return await fn()
        } catch (e) {
            lastError = e
            console.log(`[YTMP4] ${label} nakaam (trial ${i}/${retries}):`, e.message)
            if (i < retries) await new Promise(r => setTimeout(r, delayMs * i))
        }
    }
    throw lastError
}

// ── SAVETUBE.ME: Method bunyadi, extract + decrypt AES-128-CBC ──────────────
const SAVETUBE_KEY = Buffer.from('C5D58EF67A7584E4A29F6C35BBC4EB12', 'hex')
const SAVETUBE_HEADERS = {
    'Content-Type': 'application/json',
    Origin: 'https://yt.savetube.me',
    Referer: 'https://yt.savetube.me/',
    'User-Agent': 'Mozilla/5.0'
}

function decryptSavetube(data) {
    const encrypted = Buffer.from(data, 'base64')
    const decipher = createDecipheriv('aes-128-cbc', SAVETUBE_KEY, encrypted.subarray(0, 16))
    return JSON.parse(Buffer.concat([
        decipher.update(encrypted.subarray(16)),
        decipher.final()
    ]).toString())
}

async function getSavetubeCDN() {
    const { data } = await axios.get('https://media.savetube.vip/api/random-cdn', {
        headers: SAVETUBE_HEADERS,
        timeout: 15000
    })
    if (!data?.cdn) throw new Error('CDN savetube nahi Available')
    return data.cdn
}

async function getSavetubeMeta(videoId, cdn) {
    const { data: info } = await axios.post(`https://${cdn}/v2/info`,
        { url: `https://youtube.com/watch?v=${videoId}` },
        { headers: SAVETUBE_HEADERS, timeout: 20000 }
    )
    if (!info?.data) throw new Error('Nakaam lein metadata savetube')
    return decryptSavetube(info.data)
}

async function savetubeRequestDownload(cdn, videoId, meta, downloadType, quality) {
    const { data: dl } = await axios.post(`https://${cdn}/download`, {
        id: videoId,
        downloadType,
        quality,
        key: meta.key
    }, { headers: SAVETUBE_HEADERS, timeout: 30000 })
    return dl?.data?.downloadUrl || null
}

async function fetchSavetubeBuffer(dl) {
    const res = await axios.get(dl, {
        responseType: 'arraybuffer',
        timeout: 300000,
        maxRedirects: 10,
        maxContentLength: 200 * 1024 * 1024,
        headers: {
            'User-Agent': 'Mozilla/5.0',
            Referer: 'https://yt.savetube.me/',
            Origin: 'https://yt.savetube.me'
        }
    })
    const buffer = Buffer.from(res.data)
    if (!isValidVideoBuffer(buffer)) {
        throw new Error('File se savetube ghalat hai/korup')
    }
    return buffer
}

async function downloadViaSavetube(url, type = 'video') {
    const videoId = extractVideoId(url)
    if (!videoId) throw new Error('Nahi hai link YouTube jo valid.')

    const cdn = await getSavetubeCDN()
    const meta = await getSavetubeMeta(videoId, cdn)

    if (type === 'audio') {
        const dlUrl = await savetubeRequestDownload(cdn, videoId, meta, 'audio', '128kbps')
        if (!dlUrl) throw new Error('Audio nakaam taken se savetube')
        return { title: meta.title, thumb: meta.thumbnail, dl: dlUrl }
    }

    const qualities = ['720p', '480p', '360p', '240p']
    for (const q of qualities) {
        try {
            const dlUrl = await savetubeRequestDownload(cdn, videoId, meta, 'video', q)
            if (dlUrl) return { title: meta.title, thumb: meta.thumbnail, dl: dlUrl, quality: q }
        } catch {}
    }
    throw new Error('Sab quality video nakaam taken se savetube')
}

// ── PLAY-DL: fallback doosra, extract seedha se YouTube ────────────────
async function downloadViaPlayDl(url) {
    const videoId = extractVideoId(url)
    if (!videoId) throw new Error('Nahi hai link YouTube jo valid.')
    const cleanUrl = `https://www.youtube.com/watch?v=${videoId}`

    const info = await playdl.video_info(cleanUrl)
    const title = info?.video_details?.title || 'YouTube Video'

    const streamData = await playdl.stream_from_info(info, { discordPlayerCompatibility: false })

    const chunks = []
    await new Promise((resolve, reject) => {
        streamData.stream.on('data', (chunk) => chunks.push(chunk))
        streamData.stream.on('end', resolve)
        streamData.stream.on('error', reject)
    })

    const buffer = Buffer.concat(chunks)
    if (!buffer || buffer.length === 0) throw new Error('play-dl returning buffer khali')
    if (!isValidVideoBuffer(buffer)) throw new Error('play-dl returning buffer ghalat hai/korup')

    return { title, buffer }
}

// ── ytdl via ymcdn.org (fallback teesra) ────────────────────────────────────
async function ytdl(url, format = 'mp4') {
    const videoId = extractVideoId(url)
    if (!videoId) throw new Error('Nahi hai link YouTube jo valid.')

    const client = axios.create({
        timeout: 60000,
        maxRedirects: 10,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Linux; Android 16; NX729J) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.7271.123 Mobile Safari/537.36',
            'Referer': 'https://id.ytmp3.mobi/'
        }
    })

    const { data: init } = await withRetry(
        () => client.get('https://d.ymcdn.org/api/v1/init', {
            params: { p: 'y', 23: '1llum1n471', _: Math.random() }
        }),
        { label: 'init server' }
    )
    if (!init?.convertURL) throw new Error('Nakaam menginisialisasi server.')

    const { data: convert } = await withRetry(
        () => client.get(init.convertURL, {
            params: { v: videoId, f: format, _: Math.random() }
        }),
        { label: 'convert request' }
    )
    if (!convert?.progressURL || !convert?.downloadURL) throw new Error('Nakaam hasil kar raha hai data Convert.')

    let progress = 0, title = convert.title || '', attempts = 0
    while (progress < 3 && attempts < 20) {
        const { data } = await withRetry(
            () => client.get(convert.progressURL),
            { retries: 2, delayMs: 1000, label: 'progress poll' }
        )
        if ((data?.error || 0) > 0) throw new Error(`Error se server: ${data.error}`)
        progress = Number(data?.progress || 0)
        title = data?.title || title
        if (progress < 3) { attempts++; await new Promise(r => setTimeout(r, 250)) }
    }
    if (attempts >= 20 && progress < 3) throw new Error('Timeout Process Convert.')

    return { title, dl: convert.downloadURL }
}

// ── HAMM (ymcdn.org via a.ymcdn.org): fallback sab se end ────────────────
// Endpoint scraper Separate se `ytdl` upar (subdomain a.ymcdn.org, nahi hai
// d.ymcdn.org) plus Support redirect mein step convert — toh Fixed mufeed
// ke taur par path Reserve khud agar teesra Method doosra kompak nakaam.
const HAMM_HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    Accept: '*/*',
    'Accept-Language': 'en-US,en;q=0.9',
    Origin: 'https://id.ytmp3.mobi',
    Referer: 'https://id.ytmp3.mobi/',
    'Sec-Fetch-Dest': 'empty',
    'Sec-Fetch-Mode': 'cors',
    'Sec-Fetch-Site': 'cross-site'
}

async function downloadViaHamm(url, format = 'mp4') {
    const videoId = extractVideoId(url)
    if (!videoId) throw new Error('Nahi hai link YouTube jo valid.')

    const lowerFormat = format.toLowerCase()
    if (lowerFormat !== 'mp3' && lowerFormat !== 'mp4') throw new Error('Format zaroori hai mp3 ya mp4.')

    // 1) Init session
    const { data: initJson } = await axios.get('https://a.ymcdn.org/api/v1/init', {
        params: { p: 'y', 23: '1llum1n471', _: Math.random() },
        headers: HAMM_HEADERS,
        timeout: 30000
    })
    if (initJson?.error > 0) throw new Error(`Init API (hamm) returning error: ${initJson.error}`)
    if (!initJson?.convertURL) throw new Error('Init API (hamm) nahi returning convertURL.')

    // 2) Request Convert, follow karein redirect agar maujood hai
    let convertRequestUrl = `${initJson.convertURL}&v=${videoId}&f=${lowerFormat}&_=${Math.random()}`
    let convertJson
    let redirects = 0
    while (redirects < 5) {
        const { data } = await axios.get(convertRequestUrl, { headers: HAMM_HEADERS, timeout: 30000 })
        convertJson = data
        if (convertJson?.error > 0) throw new Error(`Convert API (hamm) returning error: ${convertJson.error}`)
        if (convertJson?.redirect > 0 && convertJson?.redirectURL) {
            convertRequestUrl = `${convertJson.redirectURL}&v=${videoId}&f=${lowerFormat}&_=${Math.random()}`
            redirects++
            continue
        }
        break
    }

    const progressURL = convertJson?.progressURL
    const downloadURL = convertJson?.downloadURL
    let title = convertJson?.title || 'YouTube'
    if (!progressURL) throw new Error('Response Convert (hamm) nahi maujood hai progressURL.')
    if (!downloadURL) throw new Error('Response Convert (hamm) nahi maujood hai downloadURL.')

    // 3) Poll progress pahunch gaya khatam (progress === 3)
    let progress = 0, pollCount = 0
    const maxPolls = 60
    while (progress < 3 && pollCount < maxPolls) {
        await new Promise(r => setTimeout(r, 1000))
        pollCount++
        const { data: progressJson } = await axios.get(progressURL, { headers: HAMM_HEADERS, timeout: 30000 })
        if (progressJson?.error > 0) throw new Error(`Progress API (hamm) returning error: ${progressJson.error}`)
        progress = Number(progressJson?.progress || 0)
        if (progressJson?.title) title = progressJson.title
    }
    if (progress < 3) throw new Error('Process Convert (hamm) timeout (>60 second).')

    return { title, dl: downloadURL }
}

// ── Lein info video (thumbnail/title/Duration) ke liye Display start ─────────
async function getVideoInfo(url) {
    try {
        const res = await axios.get(
            `https://api.nexray.web.id/downloader/ytmp4?url=${encodeURIComponent(url)}&resolusi=360&_=${Date.now()}`,
            { timeout: 60000, headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36' } }
        )
        if (res.data?.result) return res.data.result
    } catch {}

    try {
        const videoId = extractVideoId(url)
        if (!videoId) return null
        const cdn = await getSavetubeCDN()
        const meta = await getSavetubeMeta(videoId, cdn)
        return { title: meta.title, thumbnail: meta.thumbnail, duration: meta.duration }
    } catch {}

    return null
}

// ── HANDLER ────────────────────────────────────────────────────────────────
async function handler(m, { sock }) {
    const url = m.text?.trim()
    if (!url) return m.reply(`Misaal: ${m.prefix}ytmp4 https://youtube.com/watch?v=xxx`)
    if (!url.includes('youtube.com') && !url.includes('youtu.be')) return m.reply('❌ *Ehh~* URL zaroori hai YouTube~ 🥺')

    const args = m.args || []
    const action = args[0]
    const targetUrl = args.slice(1).join(' ')

    if (action === 'thumbnail' && targetUrl) {
        m.react('🕕')
        try {
            const info = await getVideoInfo(targetUrl)
            const title = info?.title || 'YouTube Video'
            const duration = formatDuration(info?.duration)
            const videoId = extractVideoId(targetUrl)
            const thumb = info?.thumbnail || (videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : '')

            const caption =
                `🎬 *${title}*\n\n` +
                `⏱️ *Duration:* ${duration}\n` +
                `🔗 *URL:* ${targetUrl}\n` +
                (info?.resolusi ? `📺 *Resolusi:* ${info.resolusi}p\n` : '') +
                `\n_via Abdul MD Bot_`

            await sock.sendMessage(m.chat, {
                image: { url: thumb },
                caption
            }, { quoted: m })
            m.react('✅')
        } catch (err) {
            m.react('❌')
            m.reply(`❌ Nakaam lein thumbnail.\n\n_${err.message}_`)
        }
        return
    }

    if (action === 'video' && targetUrl) {
        m.react('🕕')

        // 1) Savetube.me — Method bunyadi, sab se stabil
        try {
            const { title, dl } = await withRetry(
                () => downloadViaSavetube(targetUrl, 'video'),
                { retries: 2, delayMs: 2000, label: 'savetube video' }
            )
            const rawBuffer = await withRetry(
                () => fetchSavetubeBuffer(dl),
                { retries: 2, delayMs: 2000, label: 'download savetube video buffer' }
            )
            const buffer = await remuxVideoBuffer(rawBuffer)
            await sock.sendMessage(m.chat, {
                video: buffer,
                caption: `🎬 *${title || 'YouTube Video'}*\n\n_via Abdul MD Bot_`,
                mimetype: 'video/mp4'
            }, { quoted: m })
            return m.react('✅')
        } catch (savetubeErr) {
            console.log('[YTMP4] savetube nakaam, fallback ke play-dl:', savetubeErr.message)
        }

        // 2) play-dl — fallback doosra
        try {
            const { title, buffer: rawBuffer } = await withRetry(
                () => downloadViaPlayDl(targetUrl),
                { retries: 2, delayMs: 2000, label: 'play-dl video' }
            )
            const buffer = await remuxVideoBuffer(rawBuffer)
            await sock.sendMessage(m.chat, {
                video: buffer,
                caption: `🎬 *${title}*\n\n_via Abdul MD Bot_`,
                mimetype: 'video/mp4'
            }, { quoted: m })
            return m.react('✅')
        } catch (playDlErr) {
            console.log('[YTMP4] play-dl nakaam, fallback ke ymcdn.org:', playDlErr.message)
        }

        // 3) ymcdn.org (d.ymcdn.org) — fallback teesra
        try {
            const { title, dl } = await withRetry(
                () => ytdl(targetUrl, 'mp4'),
                { retries: 2, delayMs: 3000, label: 'ytdl mp4' }
            )
            const vidRes = await withRetry(
                () => axios.get(dl, {
                    responseType: 'arraybuffer',
                    timeout: 300000,
                    maxRedirects: 10,
                    maxContentLength: 200 * 1024 * 1024,
                    headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 16; NX729J) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.7271.123 Mobile Safari/537.36' }
                }),
                { retries: 3, delayMs: 3000, label: 'download video buffer' }
            )
            const rawBuffer = Buffer.from(vidRes.data)
            if (!isValidVideoBuffer(rawBuffer)) throw new Error('File se ymcdn.org ghalat hai/korup')
            const buffer = await remuxVideoBuffer(rawBuffer)
            await sock.sendMessage(m.chat, {
                video: buffer,
                caption: `🎬 *${title || 'YouTube Video'}*\n\n_via Abdul MD Bot_`,
                mimetype: 'video/mp4'
            }, { quoted: m })
            return m.react('✅')
        } catch (ytdlErr) {
            console.log('[YTMP4] ymcdn.org nakaam, fallback ke hamm:', ytdlErr.message)
        }

        // 4) Hamm (a.ymcdn.org) — fallback sab se end
        try {
            const { title, dl } = await withRetry(
                () => downloadViaHamm(targetUrl, 'mp4'),
                { retries: 2, delayMs: 3000, label: 'hamm ytmp4' }
            )
            const vidRes = await withRetry(
                () => axios.get(dl, {
                    responseType: 'arraybuffer',
                    timeout: 300000,
                    maxRedirects: 10,
                    maxContentLength: 200 * 1024 * 1024,
                    headers: HAMM_HEADERS
                }),
                { retries: 3, delayMs: 3000, label: 'download video buffer (hamm)' }
            )
            const rawBuffer = Buffer.from(vidRes.data)
            if (!isValidVideoBuffer(rawBuffer)) throw new Error('File se hamm ghalat hai/korup')
            const buffer = await remuxVideoBuffer(rawBuffer)
            await sock.sendMessage(m.chat, {
                video: buffer,
                caption: `🎬 *${title || 'YouTube Video'}*\n\n_via Abdul MD Bot_`,
                mimetype: 'video/mp4'
            }, { quoted: m })
            m.react('✅')
        } catch (err) {
            m.react('❌')
            m.reply(`❌ Nakaam download video.\n\n_${err.message}_\n\n_Keempat Method (savetube, play-dl, ymcdn.org & hamm) nakaam, koshish karein dobara kuch waqt ya~_`)
        }
        return
    }

    if (action === 'audio' && targetUrl) {
        m.react('🕕')

        // 1) Savetube.me — Method bunyadi
        try {
            const { title, dl } = await withRetry(
                () => downloadViaSavetube(targetUrl, 'audio'),
                { retries: 2, delayMs: 2000, label: 'savetube audio' }
            )
            await sock.sendMessage(m.chat, {
                audio: { url: dl },
                mimetype: 'audio/mpeg',
                ptt: false,
                fileName: `${title || 'audio'}.mp3`
            }, { quoted: m })
            return m.react('✅')
        } catch (savetubeErr) {
            console.log('[YTMP4] savetube audio nakaam, fallback ke nexray/ytdl:', savetubeErr.message)
        }

        // 2) nexray, phir ytdl mp3 — fallback doosra
        try {
            let dlUrl = null, title = ''
            try {
                const res = await withRetry(
                    () => axios.get(
                        `https://api.nexray.eu.cc/downloader/v1/ytmp3?url=${encodeURIComponent(targetUrl)}`,
                        { timeout: 60000, headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36' } }
                    ),
                    { retries: 2, delayMs: 2000, label: 'nexray audio' }
                )
                dlUrl = res.data?.result?.url
                title = res.data?.result?.title || ''
            } catch {}

            if (!dlUrl) {
                const fb = await withRetry(
                    () => ytdl(targetUrl, 'mp3'),
                    { retries: 2, delayMs: 3000, label: 'ytdl mp3 fallback' }
                )
                dlUrl = fb.dl
                title = fb.title || ''
            }

            if (!dlUrl) throw new Error('nexray & ymcdn.org koi baat nahi nahi returning URL audio')

            await sock.sendMessage(m.chat, {
                audio: { url: dlUrl },
                mimetype: 'audio/mpeg',
                ptt: false,
                fileName: `${title || 'audio'}.mp3`
            }, { quoted: m })
            return m.react('✅')
        } catch (nexrayErr) {
            console.log('[YTMP4] nexray/ymcdn.org audio nakaam, fallback ke hamm:', nexrayErr.message)
        }

        // 3) Hamm (a.ymcdn.org) — fallback sab se end
        try {
            const { title, dl } = await withRetry(
                () => downloadViaHamm(targetUrl, 'mp3'),
                { retries: 2, delayMs: 3000, label: 'hamm ytmp3' }
            )
            await sock.sendMessage(m.chat, {
                audio: { url: dl },
                mimetype: 'audio/mpeg',
                ptt: false,
                fileName: `${title || 'audio'}.mp3`
            }, { quoted: m })
            m.react('✅')
        } catch (err) {
            m.react('❌')
            m.reply(`❌ Nakaam download audio.\n\n_${err.message}_\n\n_Ketiga Method (savetube, nexray/ymcdn.org & hamm) nakaam, koshish karein dobara kuch waqt ya~_`)
        }
        return
    }

    // ── Main: show button ────────────────────────────────────────────────
    m.react('🕕')
    try {
        const info = await getVideoInfo(url)
        const title = info?.title || 'YouTube Video'
        const duration = formatDuration(info?.duration)
        const videoId = extractVideoId(url)
        const thumb = info?.thumbnail || (videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : '')

        await sock.sendMessage(m.chat, {
            text: `🎬 *${title}*\n\n⏱️ *Duration:* ${duration}\n\n_Pilih Option neeche:_`,
            interactiveButtons: [
                {
                    name: 'single_select',
                    buttonParamsJson: JSON.stringify({
                        title: '📥 Chunein Option',
                        sections: [
                            {
                                title: 'Kya jo aap chahte hain?',
                                rows: [
                                    {
                                        title: '🖼️ Thumbnail + Info Complete',
                                        description: 'Bhejein thumbnail ke sath caption detail',
                                        id: `${m.prefix}ytmp4 thumbnail ${url}`
                                    },
                                    {
                                        title: '🎬 Download Video',
                                        description: 'Bhejein file video MP4',
                                        id: `${m.prefix}ytmp4 video ${url}`
                                    },
                                    {
                                        title: '🎵 Download Audio',
                                        description: 'Bhejein file audio MP3',
                                        id: `${m.prefix}ytmp4 audio ${url}`
                                    }
                                ]
                            }
                        ]
                    })
                }
            ]
        }, { quoted: m })

        m.react('✅')
    } catch (err) {
        console.error('[YTMP4]', err?.message || err)
        m.react('❌')
        m.reply(`❌ Nakaam fetch kar raha hai info video.\n\n_${err.message || 'Error aa gaya hai nahi known'}_`)
    }
}

module.exports = {
    config: pluginConfig,
    handler
}