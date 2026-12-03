// cr: Abdul MD
// lib/youtube.js — Bulletproof Multi-Engine YouTube Search + Anti-403 Multi-API & Innertube MP3/MP4 Resolver
'use strict'
const axios = require('axios')
const dl = require('./downloader')

let ytsPkg = null
try { ytsPkg = require('yt-search') } catch {}
let btch = null
try { btch = require('btch-downloader') } catch {}

const UA = dl.UA || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36'
const watchUrl = (id) => `https://www.youtube.com/watch?v=${id}`
const thumbOf = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
const cut = (s, n = 60) => {
  const t = String(s || '')
  return t.length > n ? t.slice(0, n - 1) + '…' : t
}

function videoIdFrom(url) {
  try {
    const u = new URL(String(url))
    const host = u.hostname.replace(/^www\.|^m\./, '')
    if (host === 'youtu.be') return u.pathname.slice(1).split('/')[0] || null
    if (host.endsWith('youtube.com')) {
      if (u.searchParams.get('v')) return u.searchParams.get('v')
      const m = u.pathname.match(/\/(?:shorts|embed|live|v)\/([a-zA-Z0-9_-]{11})/)
      if (m) return m[1]
    }
  } catch {}
  const m = String(url || '').match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([a-zA-Z0-9_-]{11})/)
  return m ? m[1] : null
}

function normalizeUrl(raw) {
  const id = videoIdFrom(raw)
  return id ? watchUrl(id) : String(raw || '').trim()
}

const textOf = (node) => node?.simpleText ?? node?.runs?.map((r) => r.text).join('') ?? ''

function collectRenderers(node, out = []) {
  if (!node || typeof node !== 'object') return out
  if (node.videoRenderer?.videoId) out.push(node.videoRenderer)
  for (const v of Array.isArray(node) ? node : Object.values(node)) collectRenderers(v, out)
  return out
}

async function infoFromUrl(rawUrl) {
  const id = videoIdFrom(rawUrl)
  if (!id) throw new Error('Invalid YouTube URL')
  if (ytsPkg) {
    try {
      const v = await ytsPkg({ videoId: id })
      if (v && v.videoId) {
        return {
          id: v.videoId,
          url: v.url || watchUrl(v.videoId),
          title: v.title || 'YouTube Video',
          channel: v.author?.name || 'YouTube',
          author: v.author?.name || 'YouTube',
          duration: v.timestamp || v.duration?.timestamp || '0:00',
          views: String(v.views || '0'),
          published: v.ago || '',
          thumb: v.thumbnail || thumbOf(v.videoId)
        }
      }
    } catch {}
  }
  try {
    const { data } = await axios.get(`https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl(id))}&format=json`, {
      headers: { 'User-Agent': UA },
      timeout: 8000
    })
    if (data?.title) {
      return {
        id,
        url: watchUrl(id),
        title: data.title,
        channel: data.author_name || 'YouTube',
        author: data.author_name || 'YouTube',
        duration: '',
        views: '',
        published: '',
        thumb: data.thumbnail_url || thumbOf(id)
      }
    }
  } catch {}
  return { id, url: watchUrl(id), title: 'YouTube Video', channel: 'YouTube', author: 'YouTube', duration: '', views: '', published: '', thumb: thumbOf(id) }
}

async function search(query, limit = 10) {
  const q = String(query || '').trim()
  if (!q) throw new Error('Search query likhein.')
  const cacheKey = `yt_s:${q.toLowerCase()}:${limit}`
  try {
    const cached = require('./speedcache.js').searchCache.get(cacheKey)
    if (cached && cached.length) return cached
  } catch {}

  const directId = videoIdFrom(q)
  if (directId) {
    try {
      const info = await infoFromUrl(q)
      if (info && info.id) return [info]
    } catch {}
  }

  // 1) Primary: yt-search
  if (ytsPkg) {
    try {
      const r = await ytsPkg(q)
      const vids = (r?.videos || []).slice(0, limit).map((v) => ({
        id: v.videoId,
        url: v.url || watchUrl(v.videoId),
        title: v.title || 'Untitled',
        channel: v.author?.name || 'YouTube',
        duration: v.timestamp || v.duration?.timestamp || '0:00',
        views: String(v.views || '0'),
        published: v.ago || '',
        thumb: v.thumbnail || thumbOf(v.videoId)
      }))
      if (vids.length) { try { require('./speedcache.js').searchCache.set(cacheKey, vids) } catch {}; return vids }
    } catch {}
  }

  // 2) Secondary: youtubei.js Innertube
  try {
    const { Innertube } = require('youtubei.js')
    const yt = await Innertube.create()
    const res = await yt.search(q, { type: 'video' })
    const vids = (res?.videos || []).slice(0, limit).map((v) => ({
      id: v.id,
      url: watchUrl(v.id),
      title: v.title?.text || 'Untitled',
      channel: v.author?.name || 'YouTube',
      duration: v.duration?.text || '0:00',
      views: v.view_count?.text || '',
      published: v.published?.text || '',
      thumb: v.thumbnails?.[v.thumbnails.length - 1]?.url || thumbOf(v.id)
    }))
    if (vids.length) return vids
  } catch {}

  // 3) Tertiary: Direct HTML scrape
  const res = await axios.get('https://www.youtube.com/results', {
    params: { search_query: q, hl: 'en', gl: 'US' },
    headers: { 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9', Cookie: 'CONSENT=YES+1' },
    timeout: 15000
  })
  const m = String(res.data).match(/var ytInitialData\s*=\s*(\{.*?\});\s*<\/script>/s)
  if (!m) throw new Error('YouTube results load nahi ho sake.')
  const data = JSON.parse(m[1])
  const seen = new Set()
  const items = []
  for (const v of collectRenderers(data)) {
    if (seen.has(v.videoId)) continue
    seen.add(v.videoId)
    items.push({
      id: v.videoId,
      url: watchUrl(v.videoId),
      title: textOf(v.title) || 'Untitled',
      channel: textOf(v.ownerText) || textOf(v.longBylineText) || 'YouTube',
      duration: textOf(v.lengthText) || '0:00',
      views: textOf(v.viewCountText) || '',
      published: textOf(v.publishedTimeText) || '',
      thumb: thumbOf(v.videoId)
    })
    if (items.length >= limit) break
  }
  if (!items.length) throw new Error('Koi YouTube video nahi mili.')
  return items
}

function pickUrlDeep(obj, preferredKeys = ['dl', 'download_url', 'downloadUrl', 'download', 'mp4', 'mp3', 'url', 'link']) {
  if (!obj) return null
  if (typeof obj === 'string') return /^https?:\/\//i.test(obj) ? obj : null
  if (Array.isArray(obj)) {
    for (const item of obj) {
      const hit = pickUrlDeep(item, preferredKeys)
      if (hit) return hit
    }
    return null
  }
  if (typeof obj === 'object') {
    for (const k of preferredKeys) {
      if (typeof obj[k] === 'string' && /^https?:\/\//i.test(obj[k])) return obj[k]
    }
    for (const k of preferredKeys) {
      if (obj[k] && typeof obj[k] === 'object') {
        const hit = pickUrlDeep(obj[k], preferredKeys)
        if (hit) return hit
      }
    }
    for (const v of Object.values(obj)) {
      if (v && typeof v === 'object') {
        const hit = pickUrlDeep(v, preferredKeys)
        if (hit) return hit
      }
    }
  }
  return null
}

// Built-in Innertube direct stream resolver (zero third-party APIs; tries ANDROID / IOS / TV_EMBEDDED clients)
async function resolveViaInnertube(videoId, isAudio) {
  const { Innertube } = require('youtubei.js')
  const clients = ['ANDROID', 'IOS', 'TV_EMBEDDED']
  for (const clientType of clients) {
    try {
      const yt = await Innertube.create({ client_type: clientType, retrieve_player: false })
      const info = await yt.getBasicInfo(videoId, clientType)
      const sd = info?.streaming_data
      if (!sd) continue
      const title = info?.basic_info?.title || ''
      if (isAudio) {
        const af = (sd.adaptive_formats || [])
          .filter((f) => f.has_audio && !f.has_video && f.url)
          .sort((a, b) => (a.mime_type?.includes('mp4') ? -1 : 1) || ((b.bitrate || 0) - (a.bitrate || 0)))
        const pick = af[0] || (sd.formats || []).find((f) => f.has_audio && f.url)
        if (pick?.url) return { url: pick.url, title }
      } else {
        const vf = (sd.formats || [])
          .filter((f) => f.has_video && f.has_audio && f.url)
          .sort((a, b) => (b.height || 0) - (a.height || 0))
        const pick = vf.find((f) => (f.height || 0) <= 720) || vf[0]
        if (pick?.url) return { url: pick.url, title }
      }
    } catch {}
  }
  throw new Error('innertube unavailable')
}

// Race multiple independent keyless YouTube engines -> first valid media buffer wins (uses anti-403 fetchBuffer)
async function resolveDownload(rawUrl, type = 'mp4') {
  const url = normalizeUrl(rawUrl)
  const videoId = videoIdFrom(url)
  const isAudio = type === 'mp3' || type === 'audio'
  const enc = encodeURIComponent(url)
  const keys = isAudio
    ? ['mp3', 'audio', 'audioUrl', 'audio_url', 'dl', 'download_url', 'downloadUrl', 'download', 'url', 'link']
    : ['mp4', 'video', 'videoUrl', 'video_url', 'dl', 'download_url', 'downloadUrl', 'download', 'url', 'link']
  const apiHeaders = { 'User-Agent': UA, Accept: 'application/json, */*' }

  const providers = [
    ...(videoId ? [['innertube', () => resolveViaInnertube(videoId, isAudio)]] : []),
    ['btch', async () => {
      if (!btch || typeof btch.youtube !== 'function') throw new Error('btch unavailable')
      const r = await btch.youtube(url)
      const u = isAudio ? (r?.mp3 || pickUrlDeep(r, keys)) : (r?.mp4 || pickUrlDeep(r, keys))
      if (!u) throw new Error('no url')
      return { url: u, title: r?.title || '' }
    }],
    ['savetube', async () => {
      const st = require('./savetube.js')
      const r = isAudio ? await st.audio(url) : await (st.video ? st.video(url, '720') : Promise.reject(new Error('no video')))
      return { url: r.url, title: r.title || '' }
    }],
    ['siputzx', async () => {
      const ep = isAudio ? 'ytmp3' : 'ytmp4'
      const { data } = await axios.get(`https://api.siputzx.my.id/api/d/${ep}?url=${enc}`, { headers: apiHeaders, timeout: 10000 })
      const u = pickUrlDeep(data?.data || data?.result || data, keys)
      if (!u) throw new Error('no url')
      return { url: u, title: data?.data?.title || data?.result?.title || '' }
    }],
    ['vreden', async () => {
      const ep = isAudio ? 'ytmp3' : 'ytmp4'
      const { data } = await axios.get(`https://api.vreden.my.id/api/${ep}?url=${enc}`, { headers: apiHeaders, timeout: 10000 })
      const u = pickUrlDeep(data?.result?.download || data?.result || data, keys)
      if (!u) throw new Error('no url')
      return { url: u, title: data?.result?.metadata?.title || data?.result?.title || '' }
    }],
    ['davidcyril', async () => {
      const ep = isAudio ? 'ytmp3' : 'ytmp4'
      const { data } = await axios.get(`https://apis.davidcyriltech.my.id/download/${ep}?url=${enc}`, { headers: apiHeaders, timeout: 10000 })
      const u = pickUrlDeep(data?.result || data, keys)
      if (!u) throw new Error('no url')
      return { url: u, title: data?.result?.title || '' }
    }],
    ['giftedtech', async () => {
      const ep = isAudio ? 'ytmp3' : 'ytmp4'
      const { data } = await axios.get(`https://api.giftedtech.web.id/api/download/${ep}?apikey=gifted&url=${enc}`, { headers: apiHeaders, timeout: 10000 })
      const u = pickUrlDeep(data?.result || data, keys)
      if (!u) throw new Error('no url')
      return { url: u, title: data?.result?.title || '' }
    }],
    ['ryzendesu', async () => {
      const ep = isAudio ? 'ytmp3' : 'ytmp4'
      const { data } = await axios.get(`https://api.ryzendesu.vip/api/downloader/${ep}?url=${enc}`, { headers: apiHeaders, timeout: 10000 })
      const u = pickUrlDeep(data, keys)
      if (!u) throw new Error('no url')
      return { url: u, title: data?.title || '' }
    }],
    ['agatz', async () => {
      const ep = isAudio ? 'ytmp3' : 'ytmp4'
      const { data } = await axios.get(`https://api.agatz.xyz/api/${ep}?url=${enc}`, { headers: apiHeaders, timeout: 10000 })
      const u = pickUrlDeep(data?.data || data, keys)
      if (!u) throw new Error('no url')
      return { url: u, title: data?.data?.title || '' }
    }]
  ]

  const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))])
  const pending = new Map(providers.map(([name, fn]) => [
    name,
    withTimeout(fn(), 12000).then((r) => ({ name, r }), (e) => ({ name, e }))
  ]))

  while (pending.size) {
    const res = await Promise.race(pending.values())
    pending.delete(res.name)
    if (res.e || !res.r?.url) continue
    try {
      const { buffer } = await dl.fetchBuffer(res.r.url)
      if (buffer.length < 8192) continue
      const head = buffer.subarray(0, 32).toString('utf8').trim().toLowerCase()
      if (head.startsWith('<!doctype') || head.startsWith('<html') || head.startsWith('{')) continue
      return { url: res.r.url, title: res.r.title || '', buffer, provider: res.name }
    } catch {}
  }

  return null
}

// Download YouTube thumbnail buffer (with optional sharp resize) for .play2 / .play3 cards
async function thumbBuffer(idOrUrl, w = 0, h = 0) {
  const id = /^[a-zA-Z0-9_-]{11}$/.test(String(idOrUrl || '')) ? String(idOrUrl) : videoIdFrom(idOrUrl)
  if (!id) return null
  const urls = [
    `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    `https://i.ytimg.com/vi/${id}/mqdefault.jpg`,
    `https://i.ytimg.com/vi/${id}/default.jpg`
  ]
  for (const u of urls) {
    try {
      const { buffer } = await dl.fetchBuffer(u)
      if (!buffer || buffer.length < 500) continue
      if (w > 0 && h > 0) {
        try {
          return await require('sharp')(buffer).resize(w, h, { fit: 'cover' }).jpeg({ quality: 78 }).toBuffer()
        } catch {}
      }
      return buffer
    } catch {}
  }
  return null
}

// Safe emoji reaction helper used by .play3 and search plugins
function react(sock, msg, emoji) {
  try {
    if (!sock || !msg?.key?.remoteJid) return Promise.resolve()
    return sock.sendMessage(msg.key.remoteJid, { react: { text: String(emoji || ''), key: msg.key } }).catch(() => {})
  } catch {
    return Promise.resolve()
  }
}

module.exports = { search, infoFromUrl, videoIdFrom, normalizeUrl, watchUrl, thumbOf, thumbBuffer, react, cut, resolveDownload }
