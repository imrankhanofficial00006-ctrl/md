// cr: Abdul MD
import axios from 'axios'
import FormData from 'form-data'
import { config } from '../../lib/engine/plugins.js'
import { pickImage } from '../../lib/core/file.js'
import { uploadPone } from '../../lib/services/scraper.js'

// .removebg -> delete karein background, bhejein 2 paigham: Document PNG transparan + Photo seedha
// .removebg Sticker -> hasilnya bheja gaya ke taur par Sticker
//
// Order: (1) remove.bg Official agar maujood hai key (2) API Reserve mein CANDIDATES (tebakan, edit ke mutabiq API-mu)
// Key remove.bg: fill karein mein config.js -> global.APIKeys.removebg = 'KEY' ya env REMOVEBG_KEY

const CANDIDATES = [
  (u) => `https://apiii-xrina.vercel.app/ai-image/removebg?url=${encodeURIComponent(u)}`,
  (u) => `https://api.nexray.eu.cc/tools/removebg?url=${encodeURIComponent(u)}`
]

const isImg = (t) => /^image\//i.test(String(t || ''))

// talash karein link http pehla mein mein JSON Reply API
const findUrl = (v) => {
  if (typeof v === 'string') return /^https?:\/\//i.test(v) ? v : null
  if (Array.isArray(v)) { for (const x of v) { const r = findUrl(x); if (r) return r } return null }
  if (v && typeof v === 'object') { for (const x of Object.values(v)) { const r = findUrl(x); if (r) return r } }
  return null
}

async function viaOfficial(buffer, key) {
  const form = new FormData()
  form.append('image_file', buffer, { filename: 'image.jpg' })
  form.append('size', 'auto')
  const res = await axios.post('https://api.remove.bg/v1.0/removebg', form, {
    headers: { ...form.getHeaders(), 'X-Api-Key': key },
    responseType: 'arraybuffer',
    timeout: 60000,
    validateStatus: () => true
  })
  if (res.status !== 200 || !isImg(res.headers['content-type'])) throw new Error(`remove.bg ${res.status}`)
  return Buffer.from(res.data)
}

async function viaCandidates(url) {
  let lastErr
  for (const build of CANDIDATES) {
    try {
      const res = await axios.get(build(url), {
        responseType: 'arraybuffer',
        timeout: 90000,
        headers: { 'User-Agent': 'Mozilla/5.0' },
        validateStatus: () => true
      })
      const type = res.headers['content-type'] || ''
      if (res.status === 200 && isImg(type)) return Buffer.from(res.data)
      if (res.status === 200 && /json/i.test(type)) {
        const link = findUrl(JSON.parse(Buffer.from(res.data).toString('utf8')))
        if (link) {
          const img = await axios.get(link, { responseType: 'arraybuffer', timeout: 60000 })
          if (isImg(img.headers['content-type'])) return Buffer.from(img.data)
        }
      }
      lastErr = new Error(`status ${res.status}`)
    } catch (e) { lastErr = e }
  }
  throw lastErr || new Error('sab API nakaam')
}

let handler = async (m, { sock, text, reply, prefix, usedPrefix }) => {
  const p = usedPrefix ?? prefix ?? '.'
  const image = pickImage(m)
  if (!image) {
    return reply(
      `✂️ *Delete karein BACKGROUND*\n\n` +
      `Bhejein / reply Photo ke sath caption:\n` +
      `• ${p}removebg → PNG transparan\n` +
      `• ${p}removebg Sticker → toh Sticker`
    )
  }

  let media
  try { media = await image.download() } catch { media = null }
  if (!media?.length) return reply('❌ Nakaam download kar raha tasveer, koshish karein bhejein repeat.')

  await reply('⏳ Delete kar raha background, thora intezar karein...')

  let result
  try {
    const key = process.env.REMOVEBG_KEY || global.APIKeys?.removebg
    if (key && key !== 'YOUR-APIKEY') {
      try { result = await viaOfficial(media, key) } catch (e) { console.error('[removebg] Official nakaam:', e?.message || e) }
    }
    if (!result) {
      const url = await uploadPone(media, `rb-${Date.now()}.jpg`)
      result = await viaCandidates(url)
    }
  } catch (e) {
    console.error('[removebg]', e?.message || e)
    return reply('❌ Nakaam delete kar raha background. API ho raha bermasalah, koshish karein dobara baad mein.')
  }

  const asSticker = /^(s|stiker|sticker)$/i.test(String(text || '').trim())
  if (asSticker) {
    return sock.sendImageAsSticker(m.chat, result, m, {
      packname: config.sticker.packname,
      author: config.sticker.author
    })
  }
  // 1) Document PNG (transparansi Fixed utuh)
  await sock.sendMessage(m.chat, {
    document: result,
    mimetype: 'image/png',
    fileName: 'removebg.png',
    caption: 'Ye hasilnya ✂️'
  }, { quoted: m })

  // 2) Photo seedha (preview chat mein)
  return sock.sendMessage(m.chat, {
    image: result,
    caption: 'Background kamyab delete kiya gaya ✅'
  }, { quoted: m })
}

handler.command = ['removebg', 'nobg', 'hapusbg']
handler.help = ['removebg [stiker]']
handler.tags = ['convert']
handler.limit = true

export default handler
