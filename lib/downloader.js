// cr: Abdul MD
// Helper downloader: Anti-403 Multi-Profile Fetcher + TikTok (tikwm) + Cobalt
'use strict'
const axios = require('axios')
const config = require('../config')

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36'
const MOBILE_UA =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Mobile Safari/537.36'
const WA_VIDEO_LIMIT = 16 * 1024 * 1024 // upar ye bheja gaya ke taur par Document

const opt = () => ({ maxMB: 80, maxImages: 10, ytQuality: '720', ...(config.downloader || {}) })
const hasCobalt = () => !!config.downloader?.cobalt?.url
const maxItems = () => opt().maxImages

// ---------- URL ----------
function getUrl(args) {
  const m = (Array.isArray(args) ? args.join(' ') : String(args || '')).match(/https?:\/\/[^\s]+/i)
  return m ? m[0] : null
}

function hostIs(url, domains) {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '').toLowerCase()
    return domains.some((d) => host === d || host.endsWith(`.${d}`))
  } catch {
    return false
  }
}

// Build domain-matched anti-403 browser headers so CDNs (TikTok, IG, FB, YT, Twitter, Pinterest, etc.) don't reject with HTTP 403
function buildHeadersForUrl(url, extraHeaders = {}) {
  let host = ''
  let origin = ''
  try {
    const u = new URL(url)
    host = u.hostname.toLowerCase()
    origin = u.origin
  } catch {}

  const h = {
    'User-Agent': UA,
    Accept: '*/*',
    'Accept-Language': 'en-US,en;q=0.9',
    'Cache-Control': 'no-cache'
  }

  if (/(tiktok|tikwm|tiktokcdn|musical\.ly|byteoversea|ibytedtos)/i.test(host)) {
    h.Referer = host.includes('tikwm') ? 'https://www.tikwm.com/' : 'https://www.tiktok.com/'
    h.Origin = host.includes('tikwm') ? 'https://www.tikwm.com' : 'https://www.tiktok.com'
  } else if (/(instagram|cdninstagram|fbcdn|facebook|fbsbx)/i.test(host)) {
    h.Referer = host.includes('facebook') ? 'https://www.facebook.com/' : 'https://www.instagram.com/'
    h['Sec-Fetch-Dest'] = 'video'
    h['Sec-Fetch-Mode'] = 'no-cors'
  } else if (/(youtube|youtu\.be|googlevideo|ytimg)/i.test(host)) {
    h.Referer = 'https://www.youtube.com/'
    h.Origin = 'https://www.youtube.com'
  } else if (/(twitter|x\.com|twimg)/i.test(host)) {
    h.Referer = 'https://x.com/'
    h.Origin = 'https://x.com'
  } else if (/(pinterest|pinimg)/i.test(host)) {
    h.Referer = 'https://www.pinterest.com/'
  } else if (/(soundcloud|sndcdn)/i.test(host)) {
    h.Referer = 'https://soundcloud.com/'
  } else if (/(reddit|redd\.it|v\.redd\.it|i\.redd\.it)/i.test(host)) {
    h.Referer = 'https://www.reddit.com/'
  } else if (origin) {
    h.Referer = `${origin}/`
  }

  return { ...h, ...(extraHeaders || {}) }
}

// ---------- TikTok (tikwm.com) ----------
const abs = (u) => (u && typeof u === 'string' && u.startsWith('/') ? `https://www.tikwm.com${u}` : u)

async function tiktok(url) {
  let body = null
  const hdrs = {
    'User-Agent': UA,
    Accept: 'application/json, text/plain, */*',
    Origin: 'https://www.tikwm.com',
    Referer: 'https://www.tikwm.com/'
  }
  try {
    const res = await axios.post('https://www.tikwm.com/api/', new URLSearchParams({ url, hd: '1' }).toString(), {
      headers: { ...hdrs, 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
      timeout: 15000
    })
    body = res.data
  } catch {
    try {
      const res2 = await axios.get(`https://www.tikwm.com/api/?url=${encodeURIComponent(url)}&hd=1`, {
        headers: hdrs,
        timeout: 15000
      })
      body = res2.data
    } catch {
      throw new Error('Server TikTok nahi sakta hai contacted, koshish karein dobara baad mein.')
    }
  }
  if (!body || body.code !== 0 || !body.data) {
    throw new Error(`Nakaam fetch kar raha hai data TikTok${body?.msg ? `: ${body.msg}` : '.'}`)
  }
  const d = body.data
  return {
    title: d.title || '',
    author: d.author?.nickname || d.author?.unique_id || '',
    username: d.author?.unique_id || '',
    region: d.region || '-',
    duration: d.duration || 0,
    plays: d.play_count || 0,
    likes: d.digg_count || 0,
    comments: d.comment_count || 0,
    shares: d.share_count || 0,
    video: abs(d.hdplay || d.play || d.wmplay),
    sdVideo: abs(d.play || d.hdplay),
    audio: abs(d.music || d.music_info?.play),
    musicTitle: d.music_info?.title || 'tiktok_audio',
    musicAuthor: d.music_info?.author || '',
    images: Array.isArray(d.images) ? d.images.map(abs).filter(Boolean) : []
  }
}

// ---------- cobalt (YouTube, Instagram, wagera) ----------
async function cobalt(url, { audio = false } = {}) {
  const c = config.downloader?.cobalt || {}
  if (!c.url) {
    throw new Error('Feature ye abhi nahi on. Owner zaroorat hai filling downloader.cobalt.url mein config.js.')
  }

  const headers = { Accept: 'application/json', 'Content-Type': 'application/json', 'User-Agent': UA }
  if (c.apiKey) headers.Authorization = `Api-Key ${c.apiKey}`

  const body = { url, videoQuality: opt().ytQuality, filenameStyle: 'basic' }
  if (audio) Object.assign(body, { downloadMode: 'audio', audioFormat: 'mp3', audioBitrate: '128' })

  let res
  try {
    res = await axios.post(c.url, body, { headers, timeout: 18000, validateStatus: () => true })
  } catch {
    throw new Error('Server downloader nahi sakta hai contacted.')
  }

  const d = res.data
  if (!d || typeof d !== 'object') throw new Error('Response server downloader ghalat hai.')
  if (d.status === 'error') throw new Error(`Download karne mein nakami hui (${d.error?.code || 'unknown'}).`)

  if (d.status === 'tunnel' || d.status === 'redirect') {
    return { items: [{ url: d.url, filename: d.filename, type: audio ? 'audio' : 'video' }] }
  }
  if (d.status === 'picker' && Array.isArray(d.picker)) {
    return {
      items: d.picker.map((p) => ({ url: p.url, type: p.type === 'photo' ? 'image' : 'video' })),
      audio: d.audio
    }
  }
  throw new Error('Response server downloader nahi recognized.')
}

// ---------- Anti-403 Multi-Profile Buffer Fetcher ----------
async function fetchBuffer(url, extraHeaders = {}) {
  const limit = opt().maxMB * 1024 * 1024
  const fullHeaders = buildHeadersForUrl(url, extraHeaders)
  const profiles = [
    fullHeaders,
    { ...fullHeaders, 'User-Agent': MOBILE_UA },
    // Profile 3: minimal clean headers without Referer/Origin (some signed CDNs & S3/Cloudflare URLs return 403 if Referer is present)
    { 'User-Agent': UA, Accept: '*/*' }
  ]

  let lastErr = null
  for (let i = 0; i < profiles.length; i++) {
    try {
      const res = await axios.get(url, {
        responseType: 'arraybuffer',
        headers: profiles[i],
        timeout: 120000,
        maxRedirects: 10,
        maxContentLength: limit,
        maxBodyLength: limit,
        validateStatus: (s) => s >= 200 && s < 400
      })
      const buffer = Buffer.from(res.data)
      const mime = String(res.headers['content-type'] || '')
      if (/text\/html/i.test(mime)) {
        const err = new Error('Server returned HTML page instead of media')
        err.response = { status: 403 }
        throw err
      }
      if (buffer.length > 0) return { buffer, mime }
      throw new Error('Empty media response')
    } catch (err) {
      lastErr = err
      if (/maxContentLength|maxBodyLength/i.test(err.message || '')) {
        throw new Error(`Size file melebihi limit ${opt().maxMB} MB.`)
      }
      const status = err.response?.status
      // Only retry alternate header profiles on 401/403/406/429/400
      if (status && ![400, 401, 403, 406, 429].includes(status)) break
      if (i < profiles.length - 1) continue
    }
  }

  const why = lastErr?.response?.status ? `HTTP ${lastErr.response.status}` : lastErr?.code || lastErr?.message || 'nahi known'
  let host = ''
  try { host = new URL(url).host } catch {}
  console.log(`[DL] download karein nakaam (${why}) se ${host || 'URL nahi known'}`)
  throw new Error(`Download karne mein nakami hui file media (${why}).`)
}

function kindOf(mime = '', filename = '', fallback = 'video') {
  const m = String(mime).toLowerCase()
  if (m.startsWith('image/')) return 'image'
  if (m.startsWith('audio/')) return 'audio'
  if (m.startsWith('video/')) return 'video'
  const ext = (String(filename).split('.').pop() || '').toLowerCase()
  if (['jpg', 'jpeg', 'png', 'webp'].includes(ext)) return 'image'
  if (['mp3', 'm4a', 'opus', 'ogg'].includes(ext)) return 'audio'
  if (['mp4', 'webm', 'mkv'].includes(ext)) return 'video'
  return fallback
}

async function sendItem(sock, from, msg, item, caption) {
  const { buffer, mime } = await fetchBuffer(item.url, item.headers)
  return sendBuffer(sock, from, msg, buffer, kindOf(mime, item.filename, item.type), { filename: item.filename, caption })
}

// kind: 'image' | 'audio' | 'video'. Upar 16 MB bheja gaya ke taur par Document.
async function sendBuffer(sock, from, msg, buffer, kind, { filename, caption, mime } = {}) {
  const item = { filename }
  const q = { quoted: msg }
  const big = buffer.length > WA_VIDEO_LIMIT
  const sendFn = sock.__rawSend || sock.sendMessage.bind(sock)

  if (kind === 'image') return sendFn(from, { image: buffer, caption }, q)
  if (kind === 'audio') {
    const amime = mime || 'audio/mpeg'
    if (big) {
      return sendFn(from, { document: buffer, mimetype: amime, fileName: item.filename || 'audio.mp3' }, q)
    }
    return sendFn(from, { audio: buffer, mimetype: amime, fileName: item.filename || 'audio.mp3' }, q)
  }
  if (big) {
    return sendFn(
      from,
      { document: buffer, mimetype: 'video/mp4', fileName: item.filename || 'video.mp4', caption },
      q
    )
  }
  return sendFn(from, { video: buffer, mimetype: 'video/mp4', caption }, q)
}

module.exports = { getUrl, hostIs, tiktok, cobalt, hasCobalt, maxItems, sendItem, sendBuffer, fetchBuffer, kindOf, buildHeadersForUrl, UA }
