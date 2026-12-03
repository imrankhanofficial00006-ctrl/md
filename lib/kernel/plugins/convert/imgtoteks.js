// cr: Abdul MD
// .imgtoteks / .scanread — ekstrak text se tasveer (layanan ScanRead.ai, nateeja format markdown)
// Istemal ka tareeqa:
// bhejein Photo ke sath caption .imgtoteks
// reply Photo ke sath .imgtoteks
//   .imgtoteks https://link-tasveer.jpg
// Source start: STARLABS (img to text)
import { getMedia } from '../../lib/group/sosial.js'

const AKUNLABS = 'https://akunlabs.my.id'
const SCANREAD = 'https://scanread.ai'
const POLL_INTERVAL = 3000
const MAX_TIMEOUT = 120000
const MAX_SIZE = 10 * 1024 * 1024 // 10 MB
const UA = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/155.0.0.0 Mobile Safari/537.36'

const sleep = (ms) => new Promise(r => setTimeout(r, ms))
const EXT_MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp' }

// request JSON ke sath timeout; nahi melempar error ke liye status non-2xx taake paigham servernya sakta hai read kiya gaya
async function req(url, { method = 'GET', headers = {}, body, cookie } = {}) {
    const res = await fetch(url, {
        method,
        headers: {
            'User-Agent': UA,
            Accept: 'application/json',
            ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
            ...(cookie ? { Cookie: cookie } : {}),
            ...headers
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(60000)
    })
    const raw = await res.text()
    let json = null
    try { json = JSON.parse(raw) } catch {}
    return { status: res.status, raw, json }
}

// lein tasveer: se kiriman / reply, ya se link mein text command
async function getImage(m, text) {
    const media = await getMedia(m, ['image']).catch(() => null)
    if (media?.buffer) {
        const mime = /^image\//.test(media.mime) ? media.mime.split(';')[0] : 'image/jpeg'
        return { buffer: media.buffer, mime, name: `image.${mime.split('/')[1] === 'jpeg' ? 'jpg' : mime.split('/')[1] || 'jpg'}` }
    }
    const url = String(text || '').trim().split(/\s+/)[0]
    if (/^https?:\/\//i.test(url)) {
        const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(60000) })
        if (!res.ok) throw new Error(`Download karne mein nakami hui tasveer (${res.status}).`)
        const type = (res.headers.get('content-type') || '').split(';')[0]
        const ext = (new URL(url).pathname.split('.').pop() || '').toLowerCase()
        const mime = type.startsWith('image/') ? type : EXT_MIME[ext]
        if (!mime) throw new Error('Link wo nahi hai tasveer.')
        const name = decodeURIComponent(new URL(url).pathname.split('/').pop() || '') || 'image.jpg'
        return { buffer: Buffer.from(await res.arrayBuffer()), mime, name }
    }
    return null
}

async function scanImage({ buffer, mime, name }) {
    // 1) token Access (+ cookie Session)
    const auth = await req(`${AKUNLABS}/api/scanread`)
    const token = auth.json?.tokens?.access_token
    if (!token) throw new Error(`Nakaam lein token (status ${auth.status}).`)
    const cookie = auth.json.cookies && typeof auth.json.cookies === 'object'
        ? Object.entries(auth.json.cookies).map(([k, v]) => `${k}=${v}`).join('; ')
        : ''
    const authz = { Authorization: `Bearer ${token}` }

    // 2) request karein URL upload
    const presign = await req(`${SCANREAD}/api/scan/presign`, {
        method: 'POST', headers: authz, cookie,
        body: { fileName: name, fileSize: buffer.length, contentType: mime }
    })
    if (!presign.json?.uploadUrl || !presign.json?.fileUrl) throw new Error('Nakaam mila URL upload se ScanRead.')

    // 3) upload tasveer
    const up = await fetch(presign.json.uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': mime, 'User-Agent': 'Mozilla/5.0' },
        body: buffer,
        signal: AbortSignal.timeout(60000)
    })
    if (!up.ok) throw new Error(`Upload tasveer nakaam (${up.status}).`)

    // 4) shuru karein Process scan
    const scan = await req(`${SCANREAD}/api/scan`, {
        method: 'POST', headers: authz, cookie,
        body: { fileUrl: presign.json.fileUrl, fileName: name, fileType: mime, pageCount: 1, targetLanguage: 'auto', outputFormat: 'markdown' }
    })
    if (!scan.json?.taskId) throw new Error('Nakaam start kar raha hai Process scan.')

    // 5) intezar karein nateeja
    const start = Date.now()
    while (Date.now() - start < MAX_TIMEOUT) {
        const st = await req(`${SCANREAD}/api/scan/${scan.json.taskId}`, { headers: authz, cookie })
        if (st.json?.status === 'done' && st.json?.fileResult) {
            const out = await fetch(st.json.fileResult, { signal: AbortSignal.timeout(60000) })
            if (!out.ok) throw new Error(`Nakaam fetch kar raha hai nateeja (${out.status}).`)
            return (await out.text()).trim()
        }
        if (st.json?.status === 'failed' || st.json?.errorMessage) throw new Error(`OCR nakaam: ${st.json.errorMessage || 'nahi known'}`)
        await sleep(POLL_INTERVAL)
    }
    throw new Error('Waqt khatam, Process OCR abhi nahi khatam.')
}

let handler = async (m, { text, prefix, command, reply }) => {
    try {
        const img = await getImage(m, text)
        if (!img) {
            return reply(`Bhejein ya reply karein *tasveer* ke sath caption ${prefix || '.'}${command}\nYa istemal karein link: ${prefix || '.'}${command} https://contoh.com/gambar.jpg`)
        }
        if (img.buffer.length > MAX_SIZE) return reply('Tasveer bohot bada hai (Max 10 MB).')

        await reply('⏳ Read karta hai text se tasveer, thora intezar karein...')
        const result = await scanImage(img)
        if (!result) return reply('Nahi maujood hai text jo terbaca di tasveer wo.')

        return reply(`*IMG TO Text*\n\n${result.length > 60000 ? result.slice(0, 60000) + '\n\n_...dipotong_' : result}`)
    } catch (e) {
        return reply(`[ ! ] ${e.message || 'Error aa gaya hai.'}`)
    }
}

handler.command = ['imgtoteks']
handler.help = ['imgtoteks']
handler.tags = ['convert']
handler.limit = true

export default handler
