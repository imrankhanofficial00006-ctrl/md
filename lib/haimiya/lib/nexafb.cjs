// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 *
 * Fallback downloader via API NexaDev (api.nexadev.my.id, baghair API key):
 * GET /api/ig?url=...            → Instagram
 *   GET /api/aio?url=... → All-in-one (TikTok, wagera)
 * GET /api/spotifyplay?q=... → search karein + play karein Song Spotify
 * Shape JSON- nahi terdokumentasi, toh Result read kiya gaya taur par longgar (search karein URL media mein
 * poora fill karein Response). Basis API sakta change kiya ja sakta hai ke zariye global.nexaApi2.
 */
'use strict'
const axios = require('axios')

const BASE = () => String(global.nexaApi2 || 'https://api.nexadev.my.id').replace(/\/+$/, '')
const UA = { 'User-Agent': 'Mozilla/5.0' }

const EXT = {
  video: /\.(mp4|mov|webm|m4v|mkv)(\?|#|$)/i,
  audio: /\.(mp3|m4a|aac|ogg|opus|wav|flac)(\?|#|$)/i,
  image: /\.(jpe?g|png|webp|gif)(\?|#|$)/i
}
const SKIP_KEY = /avatar|profile|pfp|thumb|cover|poster|icon|logo|banner|preview|artwork|photo_url_small/i
const THUMB_KEY = /thumb|cover|poster|preview|artwork|image_url|img/i

function walk(node, fn, key = '', depth = 0) {
  if (depth > 8 || node == null) return
  if (typeof node === 'string') return fn(node, key)
  if (Array.isArray(node)) return node.forEach((v) => walk(v, fn, key, depth + 1))
  if (typeof node === 'object') for (const [k, v] of Object.entries(node)) walk(v, fn, k, depth + 1)
}

const firstText = (json, keys) => {
  let found = ''
  walk(json, (v, k) => {
    if (!found && keys.test(k) && typeof v === 'string' && v.trim() && !/^https?:\/\//i.test(v)) found = v.trim()
  })
  return found
}

function failMessage(json) {
  if (json == null || json === '' || (typeof json === 'string' && /^\s*</.test(json))) return 'API nahi returning Response jo valid'
  if (typeof json !== 'object') return null
  const st = String(json.status).toLowerCase()
  const failed = json.status === false || json.success === false || json.ok === false ||
    ['error', 'failed', 'fail'].includes(st) || (typeof json.status === 'number' && json.status >= 400) || !!json.error
  if (!failed) return null
  const why = json.message || json.msg || json.error || JSON.stringify(json).slice(0, 160)
  return typeof why === 'string' ? why : JSON.stringify(why)
}

// collect karein URL media se JSON kya pun
function extractMedia(json) {
  const seen = new Set()
  const out = { videos: [], images: [], audios: [], others: [], thumb: null }
  walk(json, (v, k) => {
    if (!/^https?:\/\/\S+$/i.test(v) || seen.has(v)) return
    seen.add(v)
    const lk = k.toLowerCase()
    let kind = null
    if (EXT.video.test(v)) kind = 'video'
    else if (EXT.audio.test(v)) kind = 'audio'
    else if (EXT.image.test(v)) kind = 'image'
    if (!kind) {
      if (/video|mp4|nowm|no_?watermark|\bhd\b|\bsd\b|play/.test(lk) && !SKIP_KEY.test(lk)) kind = 'video'
      else if (/audio|music|mp3|sound|song|track/.test(lk) && !SKIP_KEY.test(lk)) kind = 'audio'
      else if (/image|photo|pic|img/.test(lk) && !SKIP_KEY.test(lk)) kind = 'image'
    }
    // tasveer named thumb/cover = nahi hai media bunyadi
    if (kind === 'image' && SKIP_KEY.test(lk)) { if (!out.thumb) out.thumb = v; return }
    if (!kind) { if (THUMB_KEY.test(lk) && !out.thumb) out.thumb = v; else if (!SKIP_KEY.test(lk)) out.others.push({ url: v, key: lk }); return }
    const rank = /nowm|no_?watermark|\bhd\b/.test(lk) ? 0 : /wm|watermark/.test(lk) ? 2 : 1
    out[kind + 's'].push({ url: v, key: lk, rank })
  })
  for (const k of ['videos', 'audios']) out[k].sort((a, b) => a.rank - b.rank)
  return out
}

async function call(path, params) {
  const res = await axios.get(BASE() + path, { params, timeout: 45000, headers: UA })
  const bad = failMessage(res.data)
  if (bad) throw new Error(bad)
  return res.data
}
const nothing = (what, json) => {
  console.log(`[nexafb] ${what}: nahi maujood hai media mein Response →`, JSON.stringify(json).slice(0, 400))
  return new Error(`NexaDev nahi returning ${what}`)
}

// ---- Instagram: Shape sama ke sath nateeja API Clutch taake code bhejein nahi changed ----
async function ig(url) {
  const json = await call('/api/ig', { url })
  const mm = extractMedia(json)
  const items = []
  for (const v of mm.videos) items.push({ type: 'video', url: v.url })
  for (const i of mm.images) items.push({ type: 'image', url: i.url })
  if (!items.length) for (const o of mm.others) items.push({ type: 'video', url: o.url })
  if (!items.length) throw nothing('media Instagram', json)
  return {
    profile: { username: firstText(json, /^(username|user|author|owner|nickname)$/i) || '-' },
    caption: { text: firstText(json, /^(caption|title|text|desc|description)$/i) || '-' },
    statistics: {},
    data: items
  }
}

// ---- AIO: Shape sama ke sath nateeja aio API Clutch (medias[]) ----
async function aio(url) {
  const json = await call('/api/aio', { url })
  const mm = extractMedia(json)
  const medias = []
  for (const v of mm.videos.slice(0, 1)) medias.push({ type: 'video', url: v.url })
  if (!medias.length) for (const i of mm.images) medias.push({ type: 'image', url: i.url })
  if (!medias.length) for (const a of mm.audios.slice(0, 1)) medias.push({ type: 'audio', url: a.url })
  if (!medias.length) for (const o of mm.others.slice(0, 1)) medias.push({ type: 'video', url: o.url })
  if (!medias.length) throw nothing('media AIO', json)
  return {
    source: firstText(json, /^(source|platform|site|type)$/i) || 'NexaDev',
    title: firstText(json, /^(title|caption|text|desc|description)$/i) || 'Media Download',
    medias
  }
}

// ---- Spotify play ----
async function play(q) {
  const json = await call('/api/spotifyplay', { q })
  const mm = extractMedia(json)
  const a = mm.audios[0] || mm.others[0]
  if (!a) throw nothing('audio Spotify', json)
  return {
    audio: a.url,
    title: firstText(json, /^(title|name|judul|track|song)$/i) || q,
    artist: firstText(json, /^(artist|artists|author|singer|channel)$/i) || '',
    thumb: mm.thumb || (mm.images[0] && mm.images[0].url) || null
  }
}

module.exports = { ig, aio, play, extractMedia, failMessage }
