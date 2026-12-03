// cr: Abdul MD
// ───────── play ─────────
// Dipecah se plugins/download/youtube.js (pehle digabung ke sath feature doosra mein ek file)
// Maujood hai cache: gana jo kabhi played (ke zariye .play ya .play2) bheja gaya seedha se cache.

import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import axios from 'axios'
import yts from 'yt-search'
import { fallbackToMp3Buffer, ytdl } from '../../lib/services/scraper.js'
import { wrapClassic, oneCommand } from '../../lib/engine/plugins.js'

// ───────── cache audio ─────────
// Save hota hai database mein/cache/audio (istemal hota hai saath ki taraf se play, play2, aur spotifymp3).
// Gana jo ho chuka kabhi downloaded bheja gaya seedha se disk baghair talash / API / download karein repeat.
// Limit: CACHE_MAX_FILES gana ya CACHE_MAX_BYTES total, jo sab se purana nahi istemal hota hai delete kiya gaya pehle.
const CACHE_DIR = path.join(process.cwd(), 'database', 'cache', 'audio')
const CACHE_MAX_FILES = 300
const CACHE_MAX_BYTES = 800 * 1024 * 1024
const CACHE_MAX_ITEM = 40 * 1024 * 1024
const CACHE_MIN_ITEM = 10 * 1024
const CACHE_ALIAS_TTL = 30 * 24 * 3600 * 1000
fs.mkdirSync(CACHE_DIR, { recursive: true })

const audioCache = (() => {
  const P = (...a) => path.join(CACHE_DIR, ...a)
  const safe = k => String(k || '').replace(/[^\w-]/g, '')
  const norm = q => String(q).toLowerCase().replace(/\s+/g, ' ').trim()
  const aliasPath = (ns, q) => P(`q-${crypto.createHash('sha1').update(`${ns}|${norm(q)}`).digest('hex').slice(0, 24)}.json`)
  const readJson = async f => { try { return JSON.parse(await fs.promises.readFile(f, 'utf8')) } catch { return null } }
  const rm = (...files) => Promise.all(files.map(f => fs.promises.unlink(f).catch(() => null)))
  const rmKey = key => rm(P(`${key}.mp3`), P(`${key}.json`), P(`${key}.jpg`))

  async function get(key) {
    key = safe(key)
    if (!key) return null
    const meta = await readJson(P(`${key}.json`))
    if (!meta) return null
    try {
      const audio = await fs.promises.readFile(P(`${key}.mp3`))
      if (audio.length < CACHE_MIN_ITEM) throw new Error('cache damaged')
      const now = new Date()
      fs.promises.utimes(P(`${key}.mp3`), now, now).catch(() => null) // tandai naya istemal hota hai
      const thumb = await fs.promises.readFile(P(`${key}.jpg`)).catch(() => null)
      return { key, meta, audio, thumb }
    } catch {
      await rmKey(key)
      return null
    }
  }

  async function alias(ns, q, key) {
    key = safe(key)
    if (!key || !norm(q)) return
    await fs.promises.writeFile(aliasPath(ns, q), JSON.stringify({ key }))
  }

  async function findByQuery(ns, q) {
    if (!norm(q)) return null
    const a = await readJson(aliasPath(ns, q))
    if (!a?.key) return null
    const hit = await get(a.key)
    if (!hit) await rm(aliasPath(ns, q))
    return hit
  }

  async function prune() {
    const names = await fs.promises.readdir(CACHE_DIR).catch(() => [])
    const now = Date.now()
    const items = []
    for (const f of names) {
      const st = await fs.promises.stat(P(f)).catch(() => null)
      if (!st) continue
      if (f.startsWith('q-')) { if (now - st.mtimeMs > CACHE_ALIAS_TTL) await rm(P(f)); continue }
      if (f.endsWith('.mp3')) items.push({ key: f.slice(0, -4), size: st.size, t: st.mtimeMs })
    }
    items.sort((a, b) => a.t - b.t)
    let total = items.reduce((n, i) => n + i.size, 0)
    let count = items.length
    for (const it of items) {
      if (count <= CACHE_MAX_FILES && total <= CACHE_MAX_BYTES) break
      await rmKey(it.key)
      total -= it.size
      count--
    }
  }

  async function save({ ns, key, meta, audio, thumb, queries = [] }) {
    key = safe(key)
    if (!key || !Buffer.isBuffer(audio) || audio.length < CACHE_MIN_ITEM || audio.length > CACHE_MAX_ITEM) return false
    const tmp = P(`${key}.mp3.tmp-${process.pid}-${Date.now()}`)
    await fs.promises.writeFile(tmp, audio)
    await fs.promises.rename(tmp, P(`${key}.mp3`))
    if (Buffer.isBuffer(thumb) && thumb.length > 1000) await fs.promises.writeFile(P(`${key}.jpg`), thumb)
    await fs.promises.writeFile(P(`${key}.json`), JSON.stringify(meta || {})) // meta aakhri = penanda cache Complete
    for (const q of queries) await alias(ns, q, key)
    await prune()
    return true
  }

  return { get, alias, findByQuery, save }
})()

const ytKey = id => (id ? `yt-${id}` : null)

const _play = (() => {
async function getAudio(url) {
  try {
    const { data } = await axios.get(
      `https://my.izuka-api.xyz/api/downloader/ytmp3?url=${encodeURIComponent(url)}`,
      { timeout: 60000 }
    )

    const download = data?.result?.download_url || data?.result?.download
    if (download) return { download, title: data?.result?.title }
  } catch (e) {
    console.error('[PLAY API]', e.message)
  }

  const fallback = await ytdl(url, 'mp3')
  if (fallback?.status && fallback?.dl) {
    return { download: fallback.dl, title: fallback.title, fallback: true }
  }

  throw new Error(fallback?.mess || 'Failed hasil kar raha hai audio')
}

async function downloadAudio(url, fallback = false) {
  if (fallback) return fallbackToMp3Buffer(url)

  const res = await axios.get(url, {
    responseType: 'arraybuffer',
    timeout: 120000,
    maxContentLength: 100 * 1024 * 1024,
    maxBodyLength: 100 * 1024 * 1024,
  })

  const type = String(res.headers['content-type'] || '').toLowerCase()
  if (type.includes('text/html') || type.includes('application/json')) {
    throw new Error('URL download nahi returning audio')
  }

  return Buffer.from(res.data)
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

let handler = async (m, { conn, usedPrefix, command, text }) => {
  const query = (text || '').trim()

  if (!query) {
    return m.reply(`🎵 *PLAY*\n\nMisaal:\n${usedPrefix + command} komang`)
  }

  await m.react('🕐')

  try {
    let info, audio, thumb

    // 1) cache se text talash jo sama
    let hit = await audioCache.findByQuery('yt', query)

    if (!hit) {
      // 2) talash karein video; kaun pata hai lagunya ho chuka maujood hai mein cache se talash doosra
      const search = await yts(query)
      if (!search.videos?.length) throw new Error('Gana/video nahi mila')

      const video = search.videos[0]
      info = {
        videoId: video.videoId,
        title: video.title,
        author: video.author?.name || '-',
        timestamp: video.timestamp || '-',
        views: video.views || 0,
        ago: video.ago || '-',
        url: video.url,
        thumbnail: video.thumbnail
      }

      const key = ytKey(info.videoId)
      hit = key ? await audioCache.get(key) : null
      if (hit) audioCache.alias('yt', query, key).catch(() => null)

      if (!hit) {
        // 3) abhi nahi maujood hai mein cache: download karein, bhejein, phir save karein mein latar peeche
        const result = await getAudio(video.url)
        ;[audio, thumb] = await Promise.all([
          downloadAudio(result.download, result.fallback),
          getThumb(video)
        ])
        if (key) {
          audioCache.save({ ns: 'yt', key, meta: info, audio, thumb, queries: [query] })
            .catch(e => console.error('[PLAY CACHE]', e.message))
        }
      }
    }

    if (hit) {
      info = hit.meta
      audio = hit.audio
      thumb = hit.thumb
    }

    const caption =
      `🎵 *NOW PLAYING*\n\n` +
      `📌 *Unwan:* ${info.title}\n` +
      `👤 *Channel:* ${info.author || '-'}\n` +
      `⏱️ *Duration:* ${info.timestamp || '-'}\n` +
      `👀 *Views:* ${formatNumber(info.views)}\n` +
      `📅 *Upload:* ${info.ago || '-'}\n\n` +
      `🔗 *YouTube:* ${info.url}`

    // Bhejein thumbnail + link YouTube.
    await conn.sendMessage(m.chat, {
      image: thumb || { url: info.thumbnail },
      caption
    }, { quoted: m })

    // Phir bhejein audio nateeja talash.
    await conn.sendMessage(m.chat, {
      audio,
      mimetype: 'audio/mpeg',
      ptt: false,
      fileName: `${String(info.title).replace(/[\\/:*?"<>|]/g, '_')}.mp3`
    }, { quoted: m })

    await m.react('✅')
  } catch (e) {
    console.error('[PLAY]', e)
    await m.react('❌')
    return m.reply(`❌ *PLAY Nakaam*\n\n${e?.message || 'Failed! Fetch nahi ho saka audio.'}`)
  }
}

handler.help = ['play']
handler.tags = ['download']
handler.command = ['play']
handler.limit = true

const __plugin = wrapClassic(handler)
function formatNumber(num = 0) {
  if (num >= 1e9) return (num / 1e9).toFixed(1) + 'B'
  if (num >= 1e6) return (num / 1e6).toFixed(1) + 'M'
  if (num >= 1e3) return (num / 1e3).toFixed(1) + 'K'
  return String(num)
}

  return __plugin
})()

_play.tags = ['download']   // category menu (pehle se mergePlugins)

// ek command = naam file
export default oneCommand(_play, 'play')
