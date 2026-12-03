// cr: Abdul MD
/**
 * Abdul MD — WhatsApp & Tele Bot
 * Plugin : AI Cover (change karein Voice audio ke model Voice AI) — gabungan tamam endpoint
 * API : https://zettai.my.id/api/v1/ai/cover
 *
 * Example: reply audio/vn + .aicover patrick → cover use karein model patrick
 * reply audio/vn + .aicover miku 3           → pitch +3
 *          .aicover patrick https://site.com/a.mp3 → use karein link audio
 * .coverpatrick / .covervillager / .covermiku (reply audio) → shortcut
 *          .covermodels → list model
 */

const axios = require('axios')
const FormData = require('form-data')
const { fileTypeFromBuffer } = require('../../lib/hitoshi-compat.cjs')
const { pickMedia } = require('../../lib/hitoshi-compat.cjs')

const APIKEY = 'zet_free100'
const BASE = 'https://zettai.my.id/api/v1/ai/cover'
const SHORTCUT = ['patrick', 'villager', 'miku']
const DEFAULT_MODEL = 'patrick'
const MAX_AUDIO_MB = 16

const http = axios.create({
    timeout: 180000,
    headers: { 'x-api-key': APIKEY },
    validateStatus: () => true
})

const isUrl = (s) => /^https?:\/\/\S+$/i.test(s || '')


// ── upload audio ke hosting temporary (koshish karein kuch host pahunch gaya kamyab) ──
async function uploadAudio(buffer) {
    const ft = (await fileTypeFromBuffer(buffer).catch(() => null)) || {}
    const ext = ft.ext || 'mp3'
    const contentType = ft.mime || 'audio/mpeg'
    const filename = `audio.${ext}`
    const opt = (form) => ({
        headers: form.getHeaders(),
        maxBodyLength: Infinity,
        maxContentLength: Infinity,
        timeout: 60000
    })
    const hosts = [
        ['catbox', async () => {
            const f = new FormData()
            f.append('reqtype', 'fileupload')
            f.append('fileToUpload', buffer, { filename, contentType })
            const r = await axios.post('https://catbox.moe/user/api.php', f, opt(f))
            return String(r.data || '').trim()
        }],
        ['uguu', async () => {
            const f = new FormData()
            f.append('files[]', buffer, { filename, contentType })
            const r = await axios.post('https://uguu.se/upload.php', f, opt(f))
            return r.data?.files?.[0]?.url
        }],
        ['tmpfiles', async () => {
            const f = new FormData()
            f.append('file', buffer, { filename, contentType })
            const r = await axios.post('https://tmpfiles.org/api/v1/upload', f, opt(f))
            return r.data?.data?.url?.replace('tmpfiles.org/', 'tmpfiles.org/dl/')
        }],
        ['qu.ax', async () => {
            const f = new FormData()
            f.append('files[]', buffer, { filename, contentType })
            f.append('expiry', '-1')
            const r = await axios.post('https://qu.ax/upload.php', f, opt(f))
            return r.data?.files?.[0]?.url
        }]
    ]
    const errs = []
    for (const [name, fn] of hosts) {
        try {
            const url = await fn()
            if (isUrl(url)) return url
            errs.push(`${name}: Response khali`)
        } catch (e) {
            errs.push(`${name}: ${e.response?.status || e.code || e.message}`)
        }
    }
    throw new Error(`Sab hosting upload nakaam (${errs.join(', ')})`)
}

// talash karein URL nateeja mein Response JSON kya pun bentuknya
function findUrl(obj, depth = 0) {
    if (!obj || depth > 5) return null
    if (typeof obj === 'string') return isUrl(obj) ? obj : null
    if (Array.isArray(obj)) {
        for (const it of obj) { const r = findUrl(it, depth + 1); if (r) return r }
        return null
    }
    if (typeof obj === 'object') {
        for (const k of ['result', 'url', 'output', 'audio', 'data', 'link']) {
            if (k in obj) { const r = findUrl(obj[k], depth + 1); if (r) return r }
        }
        for (const v of Object.values(obj)) { const r = findUrl(v, depth + 1); if (r) return r }
    }
    return null
}

const errText = (d) => {
    if (Buffer.isBuffer(d)) d = d.toString()
    if (typeof d === 'string') return d.slice(0, 300)
    return (d?.message || d?.error || JSON.stringify(d || {})).toString().slice(0, 300)
}

// panggil API cover → { url } ya { buffer }
// order trial: POST (JSON) → GET; model shortcut istemal karein /cover/<model> pehle
async function callCover({ audio, model, pitch }) {
    const isShortcut = SHORTCUT.includes(model)
    const q = { apikey: APIKEY }
    const get = (path, params) => () =>
        http.get(`${BASE}${path}`, { params: { ...params, apikey: APIKEY }, responseType: 'arraybuffer' })
    const post = (path, body) => () =>
        http.post(`${BASE}${path}`, body, { params: q, responseType: 'arraybuffer' })

    const attempts = isShortcut
        ? [
            post(`/${model}`, { audio, pitch }),
            get(`/${model}`, { audio, pitch }),
            post('', { audio, model, pitch }),
            get('', { audio, model, pitch, reverb: -1, execType: 'COVER' })
        ]
        : [
            post('', { audio, model, pitch }),
            get('', { audio, model, pitch, reverb: -1, execType: 'COVER' })
        ]

    let lastErr = 'maujood nahi hai Response'
    for (const run of attempts) {
        try {
            const res = await run()
            const buf = Buffer.from(res.data || [])
            const type = String(res.headers?.['content-type'] || '')
            if (res.status >= 400) { lastErr = `API ${res.status}: ${errText(buf)}`; continue }
            if (/^audio\//i.test(type) && buf.length) return { buffer: buf }

            let json
            try { json = JSON.parse(buf.toString()) } catch { lastErr = `Response nahi recognized: ${errText(buf)}`; continue }
            if (json?.status === false || json?.success === false || json?.error) { lastErr = errText(json); continue }
            const url = findUrl(json)
            if (url) return { url }
            lastErr = `Koi nateeja nahi mila: ${errText(json)}`
        } catch (e) {
            lastErr = e.code || e.message
        }
    }
    throw new Error(lastErr)
}

async function getModels() {
    const res = await http.get(`${BASE}/models`, { params: { apikey: APIKEY } })
    if (res.status >= 400) throw new Error(`API ${res.status}: ${errText(res.data)}`)
    let d = res.data
    d = d?.result ?? d?.data ?? d?.models ?? d
    if (!Array.isArray(d)) d = Object.values(d || {})
    return d
        .map((x) => (typeof x === 'string' ? x : x?.name || x?.model || x?.id || x?.title))
        .filter(Boolean)
}

let handler = async (m, { sock, text, command, prefix, reply }) => {
    const p = prefix || '.'
    const cmd = (command || '').toLowerCase()

    try {
        // ── list model ──
        if (cmd === 'covermodels' || cmd === 'listcover') {
            const list = await getModels()
            if (!list.length) return reply('❌ List model khali.')
            return reply(
                `🎤 *MODEL AI COVER* (${list.length})\n\n` +
                list.map((x, i) => `${i + 1}. ${x}`).join('\n') +
                `\n\n💡 Reply audio + ${p}aicover <model> [pitch]`
            )
        }

        // ── parse argumen: model, pitch, link ──
        let model = cmd.startsWith('cover') && SHORTCUT.includes(cmd.slice(5)) ? cmd.slice(5) : null
        let pitch = 0
        let audioUrl = null
        for (const t of (text || '').split(/\s+/).filter(Boolean)) {
            if (isUrl(t)) audioUrl = t
            else if (/^[+-]?\d{1,2}$/.test(t)) pitch = Math.max(-12, Math.min(12, parseInt(t)))
            else if (!model) model = t.toLowerCase()
        }
        model = model || DEFAULT_MODEL

        // ── Source audio: link, ya audio/vn jo bheja gaya/mein-reply ──
        if (!audioUrl) {
            const q = m.quoted?.text?.trim()
            if (isUrl(q)) audioUrl = q
        }
        if (!audioUrl) {
            const pm = pickMedia(m)
            if (!pm || !['audioMessage', 'videoMessage', 'documentMessage'].includes(pm.mtype)) {
                return reply(
                    `🎤 *AI COVER*\n\n` +
                    `Reply audio/vn phir type karein:\n` +
                    `${p}aicover <model> [pitch]\n` +
                    `${p}aicover patrick https://link-audio.mp3\n\n` +
                    `Shortcut: ${SHORTCUT.map((s) => p + 'cover' + s).join(', ')}\n` +
                    `List model: ${p}covermodels\n` +
                    `Pitch: -12 pahunch gaya 12 (default 0)`
                )
            }
            const buf = await pm.download()
            if (!Buffer.isBuffer(buf) || !buf.length) return reply('❌ Nakaam download kar raha audio. Bhejein repeat.')
            if (buf.length > MAX_AUDIO_MB * 1024 * 1024) return reply(`❌ Audio bohot bada hai (Max ${MAX_AUDIO_MB}MB).`)
            await reply('⏳ Uploading audio...')
            audioUrl = await uploadAudio(buf)
        }

        await reply(`🎙️ Processing cover *${model}* (pitch ${pitch})...\nThora intezar karein, sakta hai pahunch gaya kuch minute.`)

        const out = await callCover({ audio: audioUrl, model, pitch })
        let audio = out.buffer
        if (!audio) {
            const dl = await axios.get(out.url, { responseType: 'arraybuffer', timeout: 120000 })
            audio = Buffer.from(dl.data)
        }
        if (!audio?.length) throw new Error('Audio nateeja khali')

        await sock.sendMessage(m.chat, { audio, mimetype: 'audio/mpeg', ptt: false }, { quoted: m })
    } catch (e) {
        return reply(`❌ Nakaam: ${e?.message || e}`)
    }
}

handler.command = ['aicover', 'cover', 'covermodels', 'listcover', ...SHORTCUT.map((s) => 'cover' + s)]
handler.help = ['aicover <model> [pitch]', 'covermodels', ...SHORTCUT.map((s) => 'cover' + s)]
handler.tags = ['ai']
handler.limit = true


module.exports = require('../../lib/hitoshi-compat.cjs').adapt(handler)