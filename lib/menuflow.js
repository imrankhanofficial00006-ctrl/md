// cr: Abdul MD
// lib/menuflow.js — Menu Flow: Loading Animation -> Main Menu -> Catbox/URL/Local MP3 Song
'use strict'
const fs = require('fs')
const path = require('path')
const axios = require('axios')

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const ROOT = path.join(__dirname, '..')
const CACHE_MP3 = path.join(ROOT, 'media', 'menu_cached.mp3')
const CACHE_META = path.join(ROOT, 'media', 'menu_cached.url')
let _memAudio = null // { key, buffer, mimetype }
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

let ffm = null
try { ffm = require('./ffm.js') } catch {}

function isMenuCommand(command) {
  const list = Array.isArray(global.menuCommands) && global.menuCommands.length
    ? global.menuCommands
    : ['menu', 'help', 'allmenu']
  return list.map((c) => String(c).toLowerCase()).includes(String(command || '').toLowerCase())
}

async function loadingAnimation(sock, from, msg) {
  const delay = Number(global.menuLoadingDelay) > 0 ? Number(global.menuLoadingDelay) : 500
  const frames = ['Loading ..', 'Loading ...', 'Loading Complete ✓']
  let sent
  try {
    sent = await sock.sendMessage(from, { text: 'Load ho raha hai .' }, { quoted: msg })
  } catch (err) {
    console.log('[MENU] nakaam bhejein load ho raha hai:', err.message)
    return
  }
  const key = sent && sent.key
  if (!key) return
  for (const text of frames) {
    await sleep(delay)
    try {
      await sock.sendMessage(from, { text, edit: key })
    } catch (err) {
      return
    }
  }
}

function normalizeAudioUrl(raw) {
  let u = String(raw || '').trim()
  if (!u) return ''
  // Auto-fix catbox links missing protocol or using http
  if (/^files\.catbox\.moe\//i.test(u)) u = 'https://' + u
  if (/^http:\/\/files\.catbox\.moe\//i.test(u)) u = u.replace(/^http:\/\//i, 'https://')
  return u
}

function isLikelyHtml(buf) {
  if (!buf || buf.length < 16) return true
  const head = buf.subarray(0, 64).toString('utf8').trim().toLowerCase()
  return head.startsWith('<!doctype') || head.startsWith('<html') || head.startsWith('<?xml')
}

async function convertToMp3IfNeeded(buf, urlHint = '') {
  const isMp3 =
    (buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33) || // ID3
    (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0)             // MPEG frame sync
  if (isMp3) return { buffer: buf, mimetype: 'audio/mpeg' }

  // If MP4/M4A/WebM/OGG (e.g. catbox mp4/m4a/ogg upload), transcode to clean MP3 via ffmpeg when available
  if (ffm && typeof ffm.run === 'function') {
    try {
      const mp3 = await ffm.run(
        buf,
        'mp3',
        (i, o) => ['-i', i, '-vn', '-acodec', 'libmp3lame', '-b:a', '128k', '-ar', '44100', '-ac', '2', o],
        45000
      )
      if (mp3 && mp3.length > 2048) return { buffer: mp3, mimetype: 'audio/mpeg' }
    } catch (e) {
      console.log('[MENU] ffmpeg mp3 convert skipped:', e.message)
    }
  }

  const isMp4 = buf.length > 8 && buf.subarray(4, 8).toString('ascii') === 'ftyp'
  const isOgg = buf.length > 4 && buf.subarray(0, 4).toString('ascii') === 'OggS'
  const mime = isOgg ? 'audio/ogg; codecs=opus' : isMp4 ? 'audio/mp4' : /\.mp4(\?|$)/i.test(urlHint) ? 'audio/mp4' : 'audio/mpeg'
  return { buffer: buf, mimetype: mime }
}

async function downloadAudioBuffer(rawUrl, forceRefresh = false) {
  const url = normalizeAudioUrl(rawUrl)
  if (!/^https?:\/\//i.test(url)) throw new Error('Invalid audio URL')

  if (!forceRefresh) {
    if (_memAudio && _memAudio.key === url && _memAudio.buffer?.length > 1024) {
      return { buffer: _memAudio.buffer, mimetype: _memAudio.mimetype, cached: true }
    }
    try {
      if (fs.existsSync(CACHE_MP3) && fs.existsSync(CACHE_META)) {
        const savedUrl = fs.readFileSync(CACHE_META, 'utf8').trim()
        if (savedUrl === url) {
          const cached = fs.readFileSync(CACHE_MP3)
          if (cached.length > 1024 && !isLikelyHtml(cached)) {
            _memAudio = { key: url, buffer: cached, mimetype: 'audio/mpeg' }
            return { buffer: cached, mimetype: 'audio/mpeg', cached: true }
          }
        }
      }
    } catch {}
  }

  const headers = {
    'User-Agent': UA,
    'Accept': '*/*',
    'Accept-Encoding': 'identity'
  }
  if (/catbox\.moe/i.test(url)) {
    headers.Referer = 'https://catbox.moe/'
    headers.Origin = 'https://catbox.moe'
  }

  const res = await axios.get(url, {
    responseType: 'arraybuffer',
    timeout: 45000,
    maxRedirects: 10,
    headers,
    validateStatus: (s) => s >= 200 && s < 400
  })

  const rawBuf = Buffer.from(res.data)
  if (!rawBuf || rawBuf.length < 1024 || isLikelyHtml(rawBuf)) {
    throw new Error('URL se valid audio file nahi mili (HTML ya khali file return hui)')
  }

  const converted = await convertToMp3IfNeeded(rawBuf, url)
  try {
    fs.mkdirSync(path.dirname(CACHE_MP3), { recursive: true })
    fs.writeFileSync(CACHE_MP3, converted.buffer)
    fs.writeFileSync(CACHE_META, url, 'utf8')
  } catch {}

  _memAudio = { key: url, buffer: converted.buffer, mimetype: converted.mimetype }
  return { buffer: converted.buffer, mimetype: converted.mimetype, cached: false }
}

function clearAudioCache() {
  _memAudio = null
  try { if (fs.existsSync(CACHE_MP3)) fs.unlinkSync(CACHE_MP3) } catch {}
  try { if (fs.existsSync(CACHE_META)) fs.unlinkSync(CACHE_META) } catch {}
}

function resolveAudio() {
  let customUrl = ''
  try { customUrl = require('./botcustom.js').st?.data?.menuAudio || '' } catch {}
  const candidates = [customUrl, global.menuAudio, global.music]
    .map((x) => normalizeAudioUrl(x))
    .filter(Boolean)

  for (const src of candidates) {
    if (/^https?:\/\//i.test(src)) return { url: src }
    const p = path.isAbsolute(src) ? src : path.join(ROOT, src)
    if (fs.existsSync(p)) return { local: p }
  }
  return null
}

async function sendMenuAudio(sock, from, msg) {
  const src = resolveAudio()
  if (!src) {
    console.log('[MENU] audio skipped: menuAudio / music khali hai')
    return
  }

  let audioBuf = null
  let mimetype = 'audio/mpeg'
  try {
    if (src.local) {
      const raw = fs.readFileSync(src.local)
      const conv = await convertToMp3IfNeeded(raw, src.local)
      audioBuf = conv.buffer
      mimetype = conv.mimetype
    } else {
      const dl = await downloadAudioBuffer(src.url)
      audioBuf = dl.buffer
      mimetype = dl.mimetype
    }
  } catch (err) {
    console.log('[MENU] Audio fetch fail:', err.message)
    return
  }

  const rawSend = sock.__rawSend || sock.sendMessage.bind(sock)
  const payload = {
    audio: audioBuf,
    mimetype,
    ptt: global.menuAudioPtt === true,
    fileName: 'Abdul_MD_Menu.mp3'
  }
  try {
    await rawSend(from, payload, { quoted: msg })
  } catch (err) {
    try {
      await rawSend(from, { audio: audioBuf, mimetype: 'audio/mp4', ptt: false })
    } catch (err2) {
      console.log('[MENU] Audio send fail:', err2.message)
    }
  }
}

async function wrap(ctx, command, run) {
  const { sock, from, msg } = ctx
  const hasArgs = !!String(ctx.text || '').trim()
  const applicable = isMenuCommand(command) && !(global.menuFlowMainOnly !== false && hasArgs)
  if (!applicable) return run()

  if (global.menuLoading !== false) await loadingAnimation(sock, from, msg)
  const result = await run()
  if (global.menuWithAudio !== false) sendMenuAudio(sock, from, msg).catch(() => {})
  return result
}

module.exports = {
  wrap,
  isMenuCommand,
  loadingAnimation,
  sendMenuAudio,
  resolveAudio,
  downloadAudioBuffer,
  clearAudioCache,
  normalizeAudioUrl
}
