// cr: Abdul MD
// =====================================================================
// lib/thumb.js — PHOTO THUMBNAIL BOT + GIF thumbnail (configured ke zariye settings.js)
//
// global.thumbnail Photo bot: link https://... Ya path file local (mis. './media/thumbnail.jpg'). Khali = tasveer default.
// global.thumbnailGif true = menu use karta hai GIF/video (global.thumbnailvid) | false = sirf Photo
//   global.thumbnailvid  GIF/video .mp4: link https://... Ya path file local (mis. './media/thumbnail.mp4')
//
// Sab Function yahan Nahi KABHI melempar error: link Dead / file nahi maujood hai / nakaam download karein -> automatic
// use karta hai tasveer default (media/thumbnail.jpg), is liye menu nahi dobara error gara-gara thumbnail.
// =====================================================================
'use strict'

const fs = require('fs')
const path = require('path')

const ROOT = path.join(__dirname, '..')
const BUNDLED = [
  path.join(ROOT, 'media', 'thumbnail.jpg')
]
const MAX_IMAGE = 8 * 1024 * 1024
const MAX_VIDEO = 14 * 1024 * 1024
const TTL = 30 * 60 * 1000 // link Distance door downloaded repeat har 30 minute

const cache = new Map() // key Source -> { buf, at }
const inflight = new Map()

const isUrl = (s) => /^https?:\/\//i.test(String(s || '').trim())
const clean = (s) => String(s || '').trim().replace(/^file:\/\//i, '')

// path local relatif -> se folder bot
function localPath(s) {
  const p = clean(s)
  if (!p || isUrl(p)) return ''
  const abs = path.isAbsolute(p) ? p : path.resolve(ROOT, p)
  try { return fs.statSync(abs).isFile() ? abs : '' } catch { return '' }
}

async function fetchBuf(url, max, ms = 15000) {
  const res = await fetch(url, { signal: AbortSignal.timeout(ms), headers: { 'user-agent': 'Mozilla/5.0 Abdul MD' }, redirect: 'follow' })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const len = Number(res.headers.get('content-length') || 0)
  if (len && len > max) throw new Error('file bohot bada hai')
  const buf = Buffer.from(await res.arrayBuffer())
  if (buf.length < 100) throw new Error('file khali')
  if (buf.length > max) throw new Error('file bohot bada hai')
  const type = String(res.headers.get('content-type') || '')
  if (/text\/html|application\/json/i.test(type)) throw new Error('nahi hai tasveer/video (' + type + ')')
  return buf
}

// load karein ek Source (link / path) -> Buffer | null. Nateeja mein-cache.
async function load(src, max) {
  const key = clean(src)
  if (!key) return null
  const hit = cache.get(key)
  if (hit && (!isUrl(key) || Date.now() - hit.at < TTL)) return hit.buf
  if (inflight.has(key)) return inflight.get(key)
  const job = (async () => {
    try {
      let buf = null
      if (isUrl(key)) buf = await fetchBuf(key, max)
      else {
        const p = localPath(key)
        if (p) {
          const st = fs.statSync(p)
          if (st.size > 100 && st.size <= max) buf = fs.readFileSync(p)
        }
      }
      if (buf) cache.set(key, { buf, at: Date.now() })
      return buf
    } catch (err) {
      if (!load.warned) load.warned = new Set()
      if (!load.warned.has(key)) { load.warned.add(key); console.log(`[THUMB] nakaam loading "${key.slice(0, 90)}": ${err.message} — use karta hai tasveer default`) }
      return hit ? hit.buf : null // istemal karein salinan purana agar maujood hai
    } finally {
      inflight.delete(key)
    }
  })()
  inflight.set(key, job)
  return job
}

function bundled() {
  for (const f of BUNDLED) {
    const hit = cache.get(f)
    if (hit) return hit.buf
    try {
      const buf = fs.readFileSync(f)
      cache.set(f, { buf, at: Date.now() })
      return buf
    } catch {}
  }
  // 1x1 piksel andhera: Road aakhri taake pemanggil nahi kabhi mila undefined
  return Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64')
}

// Photo thumbnail bot (Buffer) — HAMESHA maujood hai hasilnya
async function image() {
  return (await load(global.thumbnail, MAX_IMAGE)) || bundled()
}

// Photo thumbnail chota (JPEG, Side Longest <= size) ke liye jpegThumbnail / link preview
async function small(size = 300) {
  const buf = await image()
  try {
    return await require('sharp')(buf).resize(size, size, { fit: 'cover' }).jpeg({ quality: 70 }).toBuffer()
  } catch {
    return buf
  }
}

// GIF/video thumbnail: { buffer, mimetype } ya null agar turned OFF / nahi maujood hai
const gifOn = () => global.thumbnailGif !== false && !!clean(global.thumbnailvid || global.thumbnailGifSrc)
async function gif() {
  if (!gifOn()) return null
  const buf = await load(global.thumbnailvid || global.thumbnailGifSrc, MAX_VIDEO)
  if (!buf) return null
  const head = buf.slice(0, 12).toString('latin1')
  if (/^GIF8/.test(head)) return { buffer: buf, mimetype: 'image/gif', isGifImage: true }
  return { buffer: buf, mimetype: 'video/mp4' }
}

// Content media ke liye menu: { video, gifPlayback } agar GIF on aur maujood hai, agar nahi { image }
async function menuMedia() {
  const g = await gif()
  if (g && !g.isGifImage) return { video: g.buffer, gifPlayback: true, mimetype: g.mimetype }
  return { image: await image() }
}

// link Public thumbnail ('' agar berupa file local) — ke liye externalAdReply.thumbnailUrl
const publicUrl = () => (isUrl(global.thumbnail) ? clean(global.thumbnail) : '')

// install karein pembantu global ke liye plugin nateeja porting (engine/*): global.getThumbnail() wagera
function install() {
  global.getThumbnail = image
  global.getThumbnailSmall = small
  global.getMenuMedia = menuMedia
  global.getThumbGif = gif
}

function reset() {
  cache.clear()
  if (load.warned) load.warned.clear()
}

// save karein Buffer ke media/ phir return karein path relatif ('./media/xxx') — istemal hota hai .tabdeel karein waqt upload karein ke GitHub nakaam
function saveLocal(buf, name) {
  const dir = path.join(ROOT, 'media')
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, name), buf)
  return './media/' + name
}

// tabdeel karein ek variable global.* settings.js mein (add karein barisnya agar abhi nahi maujood hai). Returning true agar kamyab.
function setSetting(name, value) {
  const file = path.join(ROOT, 'settings.js')
  let src = fs.readFileSync(file, 'utf8')
  const lit = typeof value === 'string' ? `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'` : String(value)
  const re = new RegExp(`^(\\s*global\\.${name}\\s*=\\s*)(?:'[^'\\n]*'|"[^"\\n]*"|\`[^\`\\n]*\`|true|false|null|[\\w.\\-]+)`, 'm')
  if (re.test(src)) src = src.replace(re, (_, pre) => pre + lit)
  else if (/global\.thumbnail\s*=.*\n/.test(src)) src = src.replace(/(global\.thumbnail\s*=.*\n)/, `$1global.${name} = ${lit}\n`)
  else src += `\nglobal.${name} = ${lit}\n`
  fs.writeFileSync(file, src)
  global[name] = value
  reset()
  return true
}

module.exports = { image, small, gif, gifOn, menuMedia, publicUrl, install, reset, saveLocal, setSetting, isUrl, localPath, bundled, load }
