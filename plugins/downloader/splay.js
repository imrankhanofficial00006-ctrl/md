// cr: Abdul MD
// =====================================================================
// splay — pemutar Music RICH HTML bergaya Spotify
//
//  .splay <unwan gana | link youtube>
//
// • Audio DITANAM mein Card (Opus mono, data URI) -> gana seedha bunyi mein mein Card
// • Pemutar: seek Wave, ±10 second, repeat, Speed, volume, FX (bass/jernih/8D), timer sleep
// • Download karein audio se kuch server SEKALIGUS (Racing) -> jo pehla kamyab istemal hota hai
// • Agar Card rich nakaam Sent, automatic bhejein audio normal (MP3)
//
// Settings opsional settings.js mein:
//    global.splay = { maxB64: 880000, maxSec: 270, cooldown: 15, preview: true, fallbackAudio: true }
// maxB64 = limit Size audio (base64) mein Card. Card bohot bada hai sakta hai dibuang chupke se ki taraf se WhatsApp
// maxSec = Duration Max audio mein Card (second)
// cooldown = pause deliver pemakaian per user (second)
// preview = bhejein Card Location chota (unwan + thumbnail) pehle pemutar
// fallbackAudio = bhejein audio MP3 normal agar Card rich nakaam
// =====================================================================
'use strict'

const crypto = require('crypto')
const fs = require('fs/promises')
const os = require('os')
const path = require('path')
const { spawn } = require('child_process')

const lazy = (p) => { try { return require(p) } catch { return null } }
const axios = require('axios')
const yts = require('yt-search')
const sharp = lazy('sharp')
const lm = lazy('../../lib/livemedia')
const richui = lazy('../../lib/richui')
const richsend = lazy('../../lib/richsend')
const FFMPEG_BIN = (lazy('@ffmpeg-installer/ffmpeg') || {}).path || 'ffmpeg'

const cfg = () => Object.assign({ maxB64: 880000, maxSec: 270, cooldown: 15, preview: true, fallbackAudio: true }, global.splay || {})

const OPUS_MIME = 'audio/webm;codecs=opus'
const OPUS_BITRATE = '24k'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const UA = 'Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36'

function extractVideoId(url) {
  const match = String(url || '').match(/(?:youtu\.be\/|youtube\.com\/(?:shorts\/|watch\?v=|embed\/|live\/))([a-zA-Z0-9_-]{11})/)
  return match ? match[1] : null
}

const fmtTime = (sec) => {
  const s = Math.max(0, Math.floor(sec))
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

const escHtml = (s = '') => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#039;')

// ---------------------------------------------------------------- download karein audio
function sniffAudio(buf) {
  if (!buf || buf.length < 16) return null
  const h4 = buf.subarray(0, 4).toString('latin1')
  if (buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33) return 'mp3'
  if (buf[0] === 0xFF && (buf[1] & 0xE0) === 0xE0) return 'mp3'
  if (buf.subarray(4, 8).toString('latin1') === 'ftyp') return 'm4a'
  if (h4 === 'OggS') return 'ogg'
  if (h4 === 'RIFF') return 'wav'
  if (h4 === 'fLaC') return 'flac'
  if (buf[0] === 0x1A && buf[1] === 0x45 && buf[2] === 0xDF && buf[3] === 0xA3) return 'webm'
  return null
}

async function fetchAudioFile(url, headers = {}) {
  if (!url || !/^https?:\/\//i.test(url)) throw new Error('link audio khali')
  const ctrl = new AbortController()
  const HARD_MS = 60000, STALL_MS = 15000
  let lastMove = Date.now(), reason = ''
  const hard = setTimeout(() => { reason = 'unduhan kelamaan'; ctrl.abort() }, HARD_MS)
  const watch = setInterval(() => { if (Date.now() - lastMove > STALL_MS) { reason = 'unduhan macet'; ctrl.abort() } }, 2000)
  try {
    const res = await axios.get(url, {
      responseType: 'arraybuffer',
      signal: ctrl.signal,
      maxContentLength: 60 * 1024 * 1024,
      headers: { 'User-Agent': UA, Accept: '*/*', ...headers },
      onDownloadProgress: () => { lastMove = Date.now() }
    })
    const buf = Buffer.from(res.data)
    if (!sniffAudio(buf)) throw new Error('file nahi hai audio (server bhejein Page error)')
    return buf
  } catch (err) {
    if (reason) throw new Error(reason)
    throw err
  } finally {
    clearTimeout(hard); clearInterval(watch)
  }
}

async function scrapeYtmp3(youtubeUrl) {
  const videoId = extractVideoId(youtubeUrl)
  if (!videoId) throw new Error('URL YouTube ghalat hai')
  const headers = { 'User-Agent': UA, Origin: 'https://id.ytmp3.mobi', Referer: 'https://id.ytmp3.mobi/' }

  const initJson = (await axios.get(`https://a.ymcdn.org/api/v1/init?p=y&23=1llum1n471&_=${Math.random()}`, { headers, timeout: 12000 })).data
  if (Number(initJson?.error) > 0 || !initJson?.convertURL) throw new Error(`init error ${initJson?.error ?? ''}`)

  let url = `${initJson.convertURL}&v=${videoId}&f=mp3&_=${Math.random()}`
  let cj, hops = 0
  for (;;) {
    cj = (await axios.get(url, { headers, timeout: 15000 })).data
    if (Number(cj?.redirect) > 0 && cj?.redirectURL) {
      if (++hops > 5) throw new Error('bohot zyada hai redirect')
      url = `${cj.redirectURL}&v=${videoId}&f=mp3&_=${Math.random()}`
      continue
    }
    break
  }
  if (Number(cj?.error) > 0) throw new Error(`convert error ${cj.error}`)
  if (!cj?.downloadURL) throw new Error('link unduhan khali')
  if (!cj.progressURL) return cj.downloadURL

  let progress = 0, n = 0
  while (progress < 3 && n < 45) {
    await sleep(1000); n++
    const pj = (await axios.get(cj.progressURL, { headers, timeout: 10000 })).data
    progress = Number(pj?.progress) || 0
  }
  if (progress < 3) throw new Error('Convert kelamaan')
  return cj.downloadURL
}

const SAVETUBE_KEY = Buffer.from('C5D58EF67A7584E4A29F6C35BBC4EB12', 'hex')
async function savetubeUrl(youtubeUrl) {
  const videoId = extractVideoId(youtubeUrl)
  if (!videoId) throw new Error('URL YouTube ghalat hai')
  const H = { 'Content-Type': 'application/json', Origin: 'https://yt.savetube.me', Referer: 'https://yt.savetube.me/', 'User-Agent': UA }

  const cdn = (await axios.get('https://media.savetube.vip/api/random-cdn', { headers: H, timeout: 12000 })).data?.cdn
  if (!cdn) throw new Error('CDN khali')
  const info = (await axios.post(`https://${cdn}/v2/info`, { url: `https://www.youtube.com/watch?v=${videoId}` }, { headers: H, timeout: 20000 })).data
  if (!info?.data) throw new Error('metadata khali')

  const enc = Buffer.from(info.data, 'base64')
  const dec = crypto.createDecipheriv('aes-128-cbc', SAVETUBE_KEY, enc.subarray(0, 16))
  const meta = JSON.parse(Buffer.concat([dec.update(enc.subarray(16)), dec.final()]).toString('utf8'))
  if (!meta?.key) throw new Error('key khali')

  const dl = (await axios.post(`https://${cdn}/download`, { id: meta.id || videoId, downloadType: 'audio', quality: '128', key: meta.key }, { headers: H, timeout: 30000 })).data
  const link = dl?.data?.downloadUrl || dl?.data?.url
  if (!link) throw new Error(dl?.message || 'link empty')
  return link
}

async function nexrayUrl(youtubeUrl) {
  const r = (await axios.get('https://api.nexray.eu.cc/downloader/ytplay', {
    params: { q: youtubeUrl }, timeout: 35000, headers: { Accept: 'application/json', 'User-Agent': UA }
  })).data
  const link = r?.result?.download_url
  if (!r?.status || !link) throw new Error('audio nahi Available')
  return link
}

async function cobaltUrl(youtubeUrl) {
  for (const api of ['https://api.cobalt.tools/', 'https://co.wuk.sh/api/json']) {
    try {
      const res = await axios.post(api, { url: youtubeUrl, downloadMode: 'audio', audioFormat: 'mp3', isAudioOnly: true, aFormat: 'mp3' }, {
        headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'User-Agent': UA }, timeout: 15000
      })
      if (res.data?.url) return res.data.url
    } catch (_) {}
  }
  throw new Error('sab instance cobalt Dead')
}

async function apiCloudUrl(youtubeUrl) {
  const BASE = 'https://api-cloud.my.id'
  for (let i = 0; i < 4; i++) {
    const r = (await axios.get(`${BASE}/downloader/ytmp3`, { params: { url: youtubeUrl }, timeout: 40000, headers: { 'User-Agent': UA } })).data
    if (!r?.status) throw new Error(r?.error || r?.message || 'API rejected')
    const res = r.result || {}
    if (res.pending) { await sleep(4000); continue }
    const p = res.proxyUrl || res.mp3Url
    if (!p) throw new Error('link khali')
    return /^https?:\/\//i.test(p) ? p : BASE + p
  }
  throw new Error('Convert abhi nahi khatam')
}

function findAudioLink(d, depth = 0) {
  if (!d || depth > 6) return null
  if (typeof d === 'string') return /^https?:\/\//i.test(d) && /\.(mp3|m4a|aac|ogg|opus|wav)(\?|#|$)/i.test(d) ? d : null
  if (Array.isArray(d)) { for (const x of d) { const f = findAudioLink(x, depth + 1); if (f) return f } return null }
  if (typeof d !== 'object') return null
  for (const k of ['download', 'downloadUrl', 'audioUrl', 'audio_url', 'url', 'link', 'mp3']) {
    const v = d[k]
    if (typeof v === 'string' && /^https?:\/\//i.test(v)) return v
    if (v) { const f = findAudioLink(v, depth + 1); if (f) return f }
  }
  for (const v of Object.values(d)) { const f = findAudioLink(v, depth + 1); if (f) return f }
  return null
}

async function azbryUrl(youtubeUrl) {
  const r = (await axios.get('https://api.azbry.com/api/download/ytplay2', { params: { q: youtubeUrl }, timeout: 60000, headers: { 'User-Agent': UA } })).data
  if (r?.status === false) throw new Error(r.message || 'API Failed')
  const link = findAudioLink(r)
  if (!link) throw new Error('link audio nahi mila')
  return link
}

// Har engine received track aur returning Buffer audio.
const viaUrl = (getUrl) => async (track) => fetchAudioFile(await getUrl(track.url))
const ENGINES = [
  ['SaveTube', viaUrl(savetubeUrl)],
  // engine ka bot khud (scriptmind / ytultra / azbry / yt-dlp), istemal hota hai agar modulnya maujood hai
  ...(lm && typeof lm.getAudio === 'function' ? [['Abdul MD', async (track) => (await lm.getAudio(track, null)).buf]] : []),
  ['API Cloud', viaUrl(apiCloudUrl)],
  ['Azbry', viaUrl(azbryUrl)],
  ['ytmp3.mobi', viaUrl(scrapeYtmp3)],
  ['Nexray', viaUrl(nexrayUrl)],
  ['Cobalt', viaUrl(cobaltUrl)]
]

// Racing: server agla / Next shamil hon Road agar jo pehle wala abhi nahi khatam mein STAGGER_MS ya ho chuka nakaam.
function downloadAudio(track) {
  const STAGGER_MS = 3500
  return new Promise((resolve, reject) => {
    let done = false, started = 0, failed = 0, nextTimer = null
    const reasons = []
    const launch = () => {
      if (done || started >= ENGINES.length) return
      const [name, run] = ENGINES[started++]
      clearTimeout(nextTimer)
      if (started < ENGINES.length) nextTimer = setTimeout(launch, STAGGER_MS)
      ;(async () => {
        try {
          const buf = await run(track)
          if (done) return
          done = true; clearTimeout(nextTimer)
          resolve(buf)
        } catch (err) {
          const why = err?.response?.status ? `HTTP ${err.response.status}` : (err?.message || String(err))
          reasons.push(`${name}: ${String(why).slice(0, 60)}`)
          failed++
          if (done) return
          if (failed >= ENGINES.length) { clearTimeout(nextTimer); done = true; reject(new Error('Tamam server audio Failed.\n' + reasons.join('\n'))) }
          else launch()
        }
      })()
    }
    launch()
  })
}

// ---------------------------------------------------------------- tasveer sampul
const toDataUri = (buf) => {
  if (!buf || buf.length < 4) return ''
  if (buf[0] === 0x89 && buf[1] === 0x50) return `data:image/png;base64,${buf.toString('base64')}`
  return `data:image/jpeg;base64,${buf.toString('base64')}`
}

async function fetchThumb(url) {
  try {
    const { data } = await axios.get(url, { responseType: 'arraybuffer', timeout: 8000, headers: { 'User-Agent': UA } })
    const raw = Buffer.from(data)
    if (sharp) return await sharp(raw).resize(300, 300, { fit: 'cover' }).jpeg({ quality: 75 }).toBuffer()
    return raw
  } catch {
    return null
  }
}

async function accentFrom(buf) {
  try {
    if (!sharp || !buf) return '30,215,96'
    const { data } = await sharp(buf).resize(10, 10, { fit: 'cover' }).removeAlpha().raw().toBuffer({ resolveWithObject: true })
    let r = 0, g = 0, b = 0, wsum = 0
    for (let i = 0; i + 2 < data.length; i += 3) {
      const mx = Math.max(data[i], data[i + 1], data[i + 2]), mn = Math.min(data[i], data[i + 1], data[i + 2])
      const w = (mx - mn) + 8
      r += data[i] * w; g += data[i + 1] * w; b += data[i + 2] * w; wsum += w
    }
    r /= wsum; g /= wsum; b /= wsum
    const mx = Math.max(r, g, b) || 1
    const k = mx < 150 ? 150 / mx : 1
    const cl = (v) => Math.max(0, Math.min(255, Math.round(v * k)))
    return `${cl(r)},${cl(g)},${cl(b)}`
  } catch (_) {
    return '30,215,96'
  }
}

// ---------------------------------------------------------------- ffmpeg
// Run karein ffmpeg par buffer. File temporary unique per pemanggilan, hamesha cleaned, aur dibatasi waqt.
function ffmpegRun(inputBuffer, makeArgs, outExt, timeoutMs = 120000) {
  return new Promise((resolve, reject) => {
    const id = `splay_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`
    const inPath = path.join(os.tmpdir(), `${id}.in`)
    const outPath = path.join(os.tmpdir(), `${id}.${outExt}`)
    const cleanup = () => Promise.all([fs.unlink(inPath).catch(() => {}), fs.unlink(outPath).catch(() => {})])
    fs.writeFile(inPath, inputBuffer).then(() => {
      let stderr = '', killed = false
      const ff = spawn(FFMPEG_BIN, makeArgs(inPath, outPath))
      const timer = setTimeout(() => { killed = true; try { ff.kill('SIGKILL') } catch {} }, timeoutMs)
      ff.stderr.on('data', (c) => { stderr = (stderr + c.toString()).slice(-1500) })
      ff.on('error', async (e) => { clearTimeout(timer); await cleanup(); reject(e) })
      ff.on('close', async (code) => {
        clearTimeout(timer)
        try {
          if (killed) throw new Error('ffmpeg bohot zyada purana')
          if (code !== 0) throw new Error('ffmpeg error: ' + (stderr.trim().split('\n').pop() || `code ${code}`))
          resolve(await fs.readFile(outPath))
        } catch (e) {
          reject(e)
        } finally {
          await cleanup()
        }
      })
    }).catch(async (e) => { await cleanup(); reject(e) })
  })
}

const compressOpus = (buf, bitrate, maxSec) => ffmpegRun(buf, (i, o) => [
  '-y', '-i', i, '-t', String(maxSec),
  '-vn', '-ac', '1', '-ar', '48000',
  '-c:a', 'libopus', '-b:a', bitrate, '-vbr', 'on',
  '-application', 'audio', '-frame_duration', '40', '-compression_level', '10',
  o
], 'webm')

const toMp3 = (buf) => ffmpegRun(buf, (i, o) => ['-y', '-i', i, '-vn', '-t', '600', '-c:a', 'libmp3lame', '-b:a', '128k', o], 'mp3', 180000)

// ---------------------------------------------------------------- Card pemutar HTML
function buildPlayerHtml(track, { thumb = '', audioDataUri = '', totalSec = 0, fullSec = 0, accent = '30,215,96', info = {}, bitrate = OPUS_BITRATE } = {}) {
  const total = totalSec || 180
  const BRAND = escHtml(String(global.botname || global.namebot || 'Abdul MD').toUpperCase().slice(0, 18))
  const durLabel = fullSec && fullSec > total + 2 ? `${fmtTime(total)} (cuplikan se ${fmtTime(fullSec)})` : fmtTime(total)
  const coverHtml = thumb
    ? `<img class="cover" id="cover" src="${thumb}">`
    : `<div class="cover ph"><svg viewBox="0 0 24 24"><path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z"/></svg></div>`
  const audioHtml = audioDataUri ? `<audio id="audio-src" src="${audioDataUri}" style="display:none"></audio>` : ''
  return `
<style>
*{box-sizing:border-box;margin:0;padding:0;font-family:-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
:root{--rgb:${accent};--ac:rgb(${accent})}
body{background:transparent;display:flex;justify-content:center;width:100%;color:#fff}
.pl{position:relative;width:100%;max-width:400px;border-radius:28px;overflow:hidden;padding:16px 18px 14px;background:radial-gradient(130% 55% at 50% -8%,rgba(var(--rgb),.5),rgba(var(--rgb),0) 70%),linear-gradient(180deg,#121a16,#0a0d0c);border:1px solid rgba(var(--rgb),.45);box-shadow:0 18px 40px rgba(0,0,0,.7),0 0 0 1px rgba(255,255,255,.03) inset}
.pl.on{animation:glow 3s ease-in-out infinite}
@keyframes glow{0%,100%{box-shadow:0 18px 40px rgba(0,0,0,.7),0 0 14px rgba(var(--rgb),.25)}50%{box-shadow:0 18px 40px rgba(0,0,0,.7),0 0 26px rgba(var(--rgb),.5)}}
.top{display:flex;align-items:center;justify-content:space-between;position:relative;z-index:3}
.ib{width:34px;height:34px;border:0;background:transparent;color:#d8dfdb;display:flex;align-items:center;justify-content:center;border-radius:50%;padding:0}
.ib svg{width:22px;height:22px;fill:currentColor}
.ib:active{background:rgba(255,255,255,.1)}
#chev svg{transition:transform .3s}.mini #chev svg{transform:rotate(180deg)}
.from{text-align:center;line-height:1.25}
.from small{display:block;font-size:9.5px;letter-spacing:2.2px;color:#9aa6a0;font-weight:700}
.from b{font-size:14px;letter-spacing:1.2px;font-weight:800}
.fx{min-width:44px;height:26px;border-radius:13px;border:1px solid rgba(var(--rgb),.6);background:rgba(var(--rgb),.14);color:var(--ac);font-size:11px;font-weight:800;letter-spacing:1px;padding:0 10px}
.fx.act{background:var(--ac);color:#06110b}
.stat{display:flex;align-items:center;gap:8px;margin:10px 2px 0;font-size:12.5px;font-weight:700;color:#b9c4be;position:relative;z-index:2}
.dot{width:22px;height:22px;border-radius:50%;background:var(--ac);display:flex;align-items:center;justify-content:center}
.dot svg{width:13px;height:13px;fill:#06110b}
.eq{display:flex;align-items:center;justify-content:space-between;width:18px;height:14px;flex:none}
.eq i{display:block;width:3px;height:14px;border-radius:2px;background:var(--ac);transform:scaleY(.3)}
.eq i:nth-child(1){transform:scaleY(.5)}.eq i:nth-child(2){transform:scaleY(.9)}.eq i:nth-child(3){transform:scaleY(.6)}.eq i:nth-child(4){transform:scaleY(.35)}
.on .eq i{animation:eqb .9s ease-in-out infinite alternate}
.on .eq i:nth-child(2){animation-duration:.7s;animation-delay:.1s}.on .eq i:nth-child(3){animation-duration:1.1s;animation-delay:.2s}.on .eq i:nth-child(4){animation-duration:.8s;animation-delay:.3s}
@keyframes eqb{from{transform:scaleY(.2)}to{transform:scaleY(1)}}
.stage{position:relative;height:0;padding-bottom:86%;margin:12px 0 4px;overflow:hidden;transition:opacity .3s,margin .35s,padding .35s}
.mini .stage{padding-bottom:0;margin:0;opacity:0}
.disc{position:absolute;left:15%;top:8.14%;width:70%;height:81.4%;border-radius:50%;background:repeating-radial-gradient(circle at 50% 50%,#101312 0,#101312 2px,#191d1b 3px,#101312 4px);box-shadow:0 8px 22px rgba(0,0,0,.6);transition:transform .8s cubic-bezier(.3,.8,.3,1);transform:translateX(0)}
.disc:after{content:"";position:absolute;left:50%;top:50%;width:30%;height:30%;border-radius:50%;transform:translate(-50%,-50%);background:rgba(var(--rgb),.85);box-shadow:0 0 0 6px #0b0e0d}
.on .disc{transform:translateX(20%)}
.disc .sp{position:absolute;inset:0;border-radius:50%}
.on .disc .sp{animation:spin 7s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.disc .sp:before{content:"";position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 0deg,rgba(255,255,255,0),rgba(255,255,255,.08) 10%,rgba(255,255,255,0) 22%,rgba(255,255,255,0) 50%,rgba(255,255,255,.07) 60%,rgba(255,255,255,0) 72%)}
.cw{overflow:hidden;border-radius:22px;box-shadow:0 16px 30px rgba(0,0,0,.6);position:absolute;left:10%;top:2.33%;width:80%;height:93.02%;transition:transform .8s cubic-bezier(.3,.8,.3,1)}
.on .cw{transform:translateX(-7.5%)}
.cw{cursor:pointer;-webkit-tap-highlight-color:transparent}
.cover.tap{animation:ctap .42s ease}
@keyframes ctap{0%{transform:scale(1)}40%{transform:scale(.9)}100%{transform:scale(1)}}
.rip{position:absolute;left:50%;top:50%;width:64px;height:64px;margin:-32px;border-radius:50%;background:rgba(255,255,255,.4);pointer-events:none;animation:rip .6s ease-out forwards}
@keyframes rip{from{transform:scale(.3);opacity:.9}to{transform:scale(3.4);opacity:0}}
.cg{position:absolute;left:50%;top:50%;width:64px;height:64px;margin:-32px;border-radius:50%;background:rgba(8,12,10,.62);display:flex;align-items:center;justify-content:center;pointer-events:none;animation:cgp .7s ease forwards}
.cg svg{width:30px;height:30px;fill:#fff}
@keyframes cgp{0%{transform:scale(.6);opacity:0}25%{transform:scale(1.08);opacity:1}100%{transform:scale(1);opacity:0}}
.cover{width:100%;height:100%;border-radius:22px;object-fit:cover;box-shadow:0 18px 34px rgba(0,0,0,.65);display:block;background:#1d2622}
.cover.ph{display:flex;align-items:center;justify-content:center}.cover.ph svg{width:72px;height:72px;fill:rgba(var(--rgb),.9)}
.chip{position:absolute;bottom:12px;height:28px;border-radius:14px;background:rgba(10,14,12,.78);padding:0 12px;display:flex;align-items:center;font-size:10.5px;font-weight:800;letter-spacing:.8px;color:#e8efe9;border:1px solid rgba(255,255,255,.08)}
.chip.l{left:12px}.chip.r{right:12px;padding:0 10px}
.tr{display:flex;align-items:center;gap:10px;margin-top:6px;position:relative;z-index:2}
.tt{flex:1;min-width:0}
.mq{overflow:hidden;white-space:nowrap;-webkit-mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent);mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)}
.mi{display:inline-block;white-space:nowrap}
.mi span{display:inline-block;font-size:20px;font-weight:800;line-height:1.3;padding-right:46px}
.mi span+span{display:none}
.mq.go .mi span+span{display:inline-block}
.mq.go .mi{animation:mq var(--d,10s) linear infinite}
@keyframes mq{from{transform:translateX(0)}to{transform:translateX(-50%)}}
.ar{font-size:14px;font-weight:600;color:#a7b3ac;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.heart{position:relative;overflow:visible;width:44px;height:44px;flex:none;border-radius:50%;background:rgba(255,255,255,.08);box-shadow:inset 0 0 0 1px rgba(255,255,255,.12);display:flex;align-items:center;justify-content:center;transition:background .25s,box-shadow .25s}
.heart svg.hi{width:23px;height:23px;fill:none;stroke:#e6eee9;stroke-width:2;stroke-linejoin:round;stroke-linecap:round;transition:fill .2s,stroke .2s}
.heart.on2{background:rgba(var(--rgb),.2);box-shadow:inset 0 0 0 1px rgba(var(--rgb),.55),0 0 16px rgba(var(--rgb),.5)}
.heart.on2 svg.hi{fill:var(--ac);stroke:var(--ac)}
.heart.pop:after{content:"";position:absolute;left:0;top:0;right:0;bottom:0;border-radius:50%;border:2px solid var(--ac);animation:hring .65s ease-out forwards;pointer-events:none}
@keyframes hring{from{transform:scale(.8);opacity:.9}to{transform:scale(2);opacity:0}}
.heart.pop svg.hi{animation:hpop .5s cubic-bezier(.2,1.6,.4,1)}
@keyframes hpop{0%{transform:scale(1)}35%{transform:scale(1.5)}70%{transform:scale(.88)}100%{transform:scale(1)}}
.heart .hb{position:absolute;left:50%;top:50%;width:10px;height:10px;margin:-5px;fill:var(--ac);stroke:none;pointer-events:none;animation:hbs .75s ease-out forwards}
@keyframes hbs{from{transform:translate(0,0) scale(.5);opacity:1}to{transform:translate(var(--dx),var(--dy)) scale(1.1);opacity:0}}
.ib{transition:transform .12s,background .2s,color .2s}.ib:active{transform:scale(.84)}
.rep.spin svg{animation:rspin .55s ease}
@keyframes rspin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
.wv{position:relative;margin-top:14px;height:50px;touch-action:none}
.wv canvas{width:100%;height:100%;display:block}
.tip{position:absolute;top:-24px;transform:translateX(-50%);background:#fff;color:#08100c;font-size:11px;font-weight:800;padding:2px 7px;border-radius:8px;display:none}
.tm{display:flex;justify-content:space-between;font-size:12px;font-weight:700;color:#98a59e;margin-top:4px;font-variant-numeric:tabular-nums}
.ctl{display:flex;align-items:center;justify-content:space-between;margin-top:8px;padding:0 2px}
.sp1{width:48px;font-size:13px;font-weight:800;color:#cfd8d2;background:none;border:0;text-align:left;padding:6px 0}.sp1.act{color:var(--ac)}
.skip{position:relative}
.skip{flex-direction:column;width:40px;height:44px;border-radius:14px}.skip svg{width:26px;height:26px;fill:currentColor}.skip b{font-size:10px;font-weight:900;margin-top:-1px;color:#9aa6a0}
.pw{position:relative;width:74px;height:74px}
.pw svg.rg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}
.pb{position:absolute;left:8px;top:8px;width:58px;height:58px;border-radius:50%;border:0;background:#fff;color:#000;display:flex;align-items:center;justify-content:center;padding:0;box-shadow:0 6px 16px rgba(0,0,0,.5)}
.pb:active{transform:scale(.93)}.pb svg{width:28px;height:28px;fill:#06110b}.pb:disabled{opacity:.5}
.rep.act{color:var(--ac);background:rgba(var(--rgb),.2)}
.vol{display:flex;align-items:center;gap:12px;margin-top:12px}
.vol .ib{width:30px;height:30px}
.vol input{flex:1;-webkit-appearance:none;appearance:none;height:5px;border-radius:3px;outline:none;background:linear-gradient(90deg,var(--ac) var(--p,100%),rgba(255,255,255,.2) var(--p,100%))}
.vol input::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 0 6px rgba(0,0,0,.5)}
.bt{display:flex;align-items:center;justify-content:space-between;margin-top:8px}
.bt .br{font-size:10px;letter-spacing:3px;font-weight:800;color:#6f7c75}
.tmr{height:30px;border-radius:15px;border:0;background:rgba(255,255,255,.07);color:#cfd8d2;font-size:11px;font-weight:800;padding:0 12px;letter-spacing:.5px}.tmr.act{background:rgba(var(--rgb),.22);color:var(--ac)}
.fxp{position:absolute;right:14px;top:56px;z-index:6;background:#171f1b;border:1px solid rgba(var(--rgb),.4);border-radius:16px;padding:10px;display:none;flex-direction:column;gap:6px;box-shadow:0 10px 24px rgba(0,0,0,.6)}
.fxp.show{display:flex}
.fxp button{height:32px;border-radius:16px;border:1px solid rgba(255,255,255,.12);background:transparent;color:#d8dfdb;font-size:11.5px;font-weight:800;letter-spacing:.8px;padding:0 14px;text-align:left}
.fxp button.act{background:var(--ac);color:#06110b;border-color:var(--ac)}
.inf{position:absolute;left:0;right:0;bottom:0;z-index:7;background:#141b17;border-top:1px solid rgba(var(--rgb),.4);border-radius:22px 22px 0 0;padding:16px 20px 20px;transform:translateY(105%);transition:transform .3s}
.inf.show{transform:translateY(0)}
.inf h4{font-size:12px;letter-spacing:2px;color:var(--ac);margin-bottom:10px}
.inf div{display:flex;justify-content:space-between;gap:14px;font-size:13px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.06);color:#d3dcd6}
.inf div span:first-child{color:#8a978f}.inf div span:last-child{text-align:right;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:65%}
.inf button{margin-top:12px;width:100%;height:38px;border:0;border-radius:19px;background:rgba(255,255,255,.1);color:#fff;font-weight:800}
.pt{position:absolute;border-radius:50%;background:rgba(var(--rgb),.55);pointer-events:none;animation:fl linear infinite;z-index:0}
@keyframes fl{from{transform:translateY(0);opacity:0}20%{opacity:.8}to{transform:translateY(-120px);opacity:0}}
</style>

<div class="pl" id="pl">
${audioHtml}
<div class="top">
  <button class="ib" id="chev"><svg viewBox="0 0 24 24"><path d="M7.41 8.59 12 13.17l4.59-4.58L18 10l-6 6-6-6z"/></svg></button>
  <div class="from"><small>HO RAHA PLAYED SE</small><b>${BRAND}</b></div>
  <button class="fx" id="fx">FX</button>
</div>
<div class="fxp" id="fxp"><button id="f1">BASS BOOST</button><button id="f2">VOICE JERNIH</button><button id="f3">8D SPASIAL</button></div>
<div class="stat"><div class="dot"><svg viewBox="0 0 24 24"><path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z"/></svg></div><span id="st">Loading audio...</span><div class="eq"><i></i><i></i><i></i><i></i></div></div>
<div class="stage" id="stage">
  <div class="disc"><div class="sp"></div></div>
  <div class="cw" id="cw">${coverHtml}<div class="chip l">OPUS ${String(bitrate).toUpperCase()}</div><div class="chip r"><div class="eq"><i></i><i></i><i></i><i></i></div></div></div>
</div>
<div class="tr">
  <div class="tt"><div class="mq" id="mq"><div class="mi"><span id="mqs">${escHtml(track.title)}</span><span>${escHtml(track.title)}</span></div></div><div class="ar">${escHtml(track.artist)}</div></div>
  <button class="ib heart" id="ht"><svg class="hi" viewBox="0 0 24 24"><path d="M12 20.8l-1.2-1.1C5.8 15.2 2.8 12.5 2.8 9c0-2.8 2.2-5 5-5 1.6 0 3.1.7 4.2 1.9C13.1 4.7 14.6 4 16.2 4c2.8 0 5 2.2 5 5 0 3.5-3 6.2-8 10.7L12 20.8z"/></svg></button>
</div>
<div class="wv" id="wv"><div class="tip" id="tip">0:00</div><canvas id="cv"></canvas></div>
<div class="tm"><span id="ct">00:00</span><span id="td">${fmtTime(total)}</span></div>
<div class="ctl">
  <button class="sp1" id="spd">1x</button>
  <button class="ib skip" id="rw"><svg viewBox="0 0 24 24"><path d="M12.5 8c-2.65 0-5.05.99-6.9 2.6L2 7v9h9l-3.62-3.62c1.39-1.2 3.16-1.88 5.12-1.88 3.54 0 6.55 2.31 7.6 5.5l2.37-.78C21.08 11.03 17.15 8 12.5 8z"/></svg><b>10</b></button>
  <div class="pw"><svg class="rg" viewBox="0 0 74 74"><circle cx="37" cy="37" r="34" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="3"/><circle id="ring" cx="37" cy="37" r="34" fill="none" stroke="var(--ac)" stroke-width="3" stroke-linecap="round" stroke-dasharray="213.6" stroke-dashoffset="213.6"/></svg>
    <button class="pb" id="pp" disabled><svg id="ip" viewBox="0 0 24 24"><path d="M8 5.14v14l11-7-11-7z"/></svg><svg id="ia" viewBox="0 0 24 24" style="display:none"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg></button></div>
  <button class="ib skip" id="ff"><svg viewBox="0 0 24 24"><path d="M11.5 8c2.65 0 5.05.99 6.9 2.6L22 7v9h-9l3.62-3.62c-1.39-1.2-3.16-1.88-5.12-1.88-3.54 0-6.55 2.31-7.6 5.5l-2.37-.78C2.92 11.03 6.85 8 11.5 8z"/></svg><b>10</b></button>
  <button class="ib rep" id="rp"><svg viewBox="0 0 24 24"><path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z"/></svg></button>
</div>
<div class="vol"><button class="ib" id="mu"><svg id="iv" viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4z"/></svg></button><input id="vl" type="range" min="0" max="100" value="100"></div>
<div class="bt"><button class="tmr" id="tmr">TIMER SLEEP</button><span class="br">${BRAND}</span><button class="ib" id="inb"><svg viewBox="0 0 24 24"><path d="M11 7h2v2h-2zm0 4h2v6h-2zm1-9a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16z"/></svg></button></div>
<div class="inf" id="inf"><h4>INFO SONG</h4>
  <div><span>Title</span><span>${escHtml(track.title)}</span></div>
  <div><span>Artist</span><span>${escHtml(track.artist)}</span></div>
  <div><span>Duration</span><span>${escHtml(durLabel)}</span></div>
  <div><span>Dekha gaya</span><span>${escHtml(String(info.views ?? '-'))}</span></div>
  <div><span>Audio</span><span>Opus ${escHtml(bitrate)} mono 48 kHz</span></div>
  <div><span>Source</span><span>YouTube</span></div>
  <button id="inx">CLOSE KAREIN</button></div>
</div>

<script>
(function(){
  var TOTAL=${total};
  var $=function(i){return document.getElementById(i)};
  var pl=$('pl'),elSrc=$('audio-src'),pp=$('pp'),st=$('st'),cv=$('cv'),g=cv.getContext('2d');
  var ctx=null,buf=null,src=null,nodes={},playing=false,baseOff=0,startedAt=0,rate=1,loop=false,peaks=null,dragging=false,dragT=0,vol=1,muted=false,sleepAt=0,sleepIdx=0,fx={bass:false,treb:false,s8d:false};
  var dpr=Math.min(2,window.devicePixelRatio||1),BARS=46;
  function fmt(s){s=Math.max(0,Math.floor(s));var m=Math.floor(s/60),r=s%60;return(m<10?'0':'')+m+':'+(r<10?'0':'')+r}
  function dur(){return buf?buf.duration:TOTAL}
  function pos(){if(!buf)return 0;if(!playing)return baseOff;var p=baseOff+(ctx.currentTime-startedAt)*rate;if(loop)p=p%buf.duration;return Math.min(p,buf.duration)}
  function dataUriToBuf(uri){var b=atob(uri.split(',')[1]),n=b.length,u=new Uint8Array(n);for(var i=0;i<n;i++)u[i]=b.charCodeAt(i);return u.buffer}
  function mkCtx(){if(ctx)return ctx;var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ctx=new C();
    nodes.bass=ctx.createBiquadFilter();nodes.bass.type='lowshelf';nodes.bass.frequency.value=140;nodes.bass.gain.value=0;
    nodes.treb=ctx.createBiquadFilter();nodes.treb.type='highshelf';nodes.treb.frequency.value=5500;nodes.treb.gain.value=0;
    nodes.gain=ctx.createGain();nodes.gain.gain.value=vol;
    nodes.pan=ctx.createStereoPanner?ctx.createStereoPanner():null;
    nodes.bass.connect(nodes.treb);if(nodes.pan){nodes.treb.connect(nodes.pan);nodes.pan.connect(nodes.gain)}else nodes.treb.connect(nodes.gain);nodes.gain.connect(ctx.destination);return ctx}
  function makePeaks(b){var d=b.getChannelData(0),n=d.length,seg=Math.floor(n/BARS),out=[],mx=0,i,j;for(i=0;i<BARS;i++){var s=0,c=0;for(j=i*seg;j<(i+1)*seg;j+=Math.max(1,seg>>7)){s+=d[j]*d[j];c++}var v=Math.sqrt(s/Math.max(1,c));out.push(v);if(v>mx)mx=v}
    for(i=0;i<BARS;i++)out[i]=.14+.86*Math.pow(out[i]/(mx||1),.7);return out}
  function fake(){var o=[],i;for(i=0;i<BARS;i++)o.push(.25+.55*Math.abs(Math.sin(i*.63)*Math.cos(i*.21)));return o}
  peaks=fake();
  function setUI(){pl.className='pl'+(playing?' on':'')+(pl.className.indexOf('mini')>-1?' mini':'');
    $('ip').style.display=playing?'none':'block';$('ia').style.display=playing?'block':'none';
    st.textContent=!buf?'Loading audio...':(playing?'Playing abhi':'Dijeda')}
 function start(off){if(!ctx||!buf)return;if(ctx.state==='suspended'){try{ctx.resume()}catch(e){}}
    stop();src=ctx.createBufferSource();src.buffer=buf;src.playbackRate.value=rate;src.loop=loop;src.connect(nodes.bass);
    off=Math.max(0,Math.min(off,buf.duration-.05));src.onended=function(){if(src===this&&playing&&!loop&&pos()>=buf.duration-.3){playing=false;baseOff=0;setUI()}};
    src.start(0,off);baseOff=off;startedAt=ctx.currentTime;playing=true;setUI()}
  function stop(){if(src){try{src.onended=null;src.stop()}catch(e){}src=null}}
  function pause(){if(!playing)return;baseOff=pos();stop();playing=false;setUI()}
  function seek(t){t=Math.max(0,Math.min(dur()-.05,t));if(playing)start(t);else baseOff=t}
  if(elSrc){var c0=mkCtx();if(c0){try{c0.decodeAudioData(dataUriToBuf(elSrc.src),function(b){buf=b;peaks=makePeaks(b);$('td').textContent=fmt(b.duration);pp.disabled=false;setUI()},function(){st.textContent='Audio Failed loaded'})}catch(e){st.textContent='Audio Failed loaded'}}}else{st.textContent='Audio available nahi hai'}
 pp.onclick=function(){if(!buf)return;if(playing)pause();else{if(baseOff>=buf.duration-.3)baseOff=0;start(baseOff)}};
  $('rw').onclick=function(){seek(pos()-10)};$('ff').onclick=function(){seek(pos()+10)};
  var SP=[1,1.25,1.5,.75];var si=0;$('spd').onclick=function(){var cur=pos();si=(si+1)%SP.length;rate=SP[si];this.textContent=(rate===1?'1':String(rate).replace(/^0/,''))+'x';this.className='sp1'+(rate!==1?' act':'');if(playing)start(cur);else baseOff=cur};
  var ft=0;function flash(m){st.textContent=m;clearTimeout(ft);ft=setTimeout(setUI,1700)}
  $('rp').onclick=function(){var cur=pos();loop=!loop;this.classList.toggle('act',loop);this.classList.remove('spin');void this.offsetWidth;this.classList.add('spin');if(src)src.loop=loop;if(playing){baseOff=cur;startedAt=ctx.currentTime}flash(loop?'Repeat karein Song: Active':'Repeat karein Song: Dead')};
 var NS='http://www.w3.org/2000/svg',HP='M12 20.8l-1.2-1.1C5.8 15.2 2.8 12.5 2.8 9c0-2.8 2.2-5 5-5 1.6 0 3.1.7 4.2 1.9C13.1 4.7 14.6 4 16.2 4c2.8 0 5 2.2 5 5 0 3.5-3 6.2-8 10.7L12 20.8z';
  var PLAYG='<svg viewBox="0 0 24 24"><path d="M8 5.14v14l11-7-11-7z"/></svg>',PAUSEG='<svg viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>';
  $('cw').onclick=function(){if(!buf)return;var box=this,cv0=box.querySelector('.cover');
    cv0.classList.remove('tap');void cv0.offsetWidth;cv0.classList.add('tap');
    var r=document.createElement('div');r.className='rip';box.appendChild(r);
    pp.onclick();
    var gl=document.createElement('div');gl.className='cg';gl.innerHTML=playing?PLAYG:PAUSEG;box.appendChild(gl);
    setTimeout(function(){if(r.parentNode)r.parentNode.removeChild(r);if(gl.parentNode)gl.parentNode.removeChild(gl)},750)};
  $('ht').onclick=function(){var btn=this,on=btn.classList.toggle('on2');btn.classList.remove('pop');void btn.offsetWidth;btn.classList.add('pop');
    if(on){for(var i=0;i<7;i++){(function(i){var h=document.createElementNS(NS,'svg');h.setAttribute('viewBox','0 0 24 24');h.setAttribute('class','hb');var pa=document.createElementNS(NS,'path');pa.setAttribute('d',HP);h.appendChild(pa);var a=i/7*6.283;h.style.setProperty('--dx',Math.round(Math.cos(a)*28)+'px');h.style.setProperty('--dy',Math.round(Math.sin(a)*28)+'px');btn.appendChild(h);setTimeout(function(){if(h.parentNode)h.parentNode.removeChild(h)},800)})(i)}}
    flash(on?'Ditambahkan ke favorit':'Dihapus dari favorit')};
  function applyVol(){var v=muted?0:vol;if(nodes.gain)nodes.gain.gain.value=v;var p=Math.round(v*100);$('vl').style.setProperty('--p',p+'%');$('iv').innerHTML=v===0?'<path d="M16.5 12A4.5 4.5 0 0 0 14 8v2.2l2.4 2.4c.1-.2.1-.4.1-.6zM19 12c0 .9-.2 1.8-.5 2.6l1.5 1.5A9 9 0 0 0 21 12c0-4.3-3-7.9-7-8.8v2.1c2.9.9 5 3.5 5 6.7zM4.3 3 3 4.3 7.7 9H3v6h4l5 5v-6.7l4.2 4.2c-.7.5-1.4.9-2.2 1.1v2.1a9 9 0 0 0 3.7-1.8l2 2 1.3-1.3L4.3 3zM12 4 9.9 6.1 12 8.2V4z"/>':'<path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4z"/>'}
  $('vl').oninput=function(){vol=this.value/100;muted=false;applyVol()};$('mu').onclick=function(){muted=!muted;applyVol()};applyVol();
  $('chev').onclick=function(){pl.className=pl.className.indexOf('mini')>-1?pl.className.replace(' mini',''):pl.className+' mini';setTimeout(chkMq,380)};
  $('fx').onclick=function(){var p=$('fxp');var s=p.className.indexOf('show')>-1;p.className='fxp'+(s?'':' show');this.className='fx'+(s?'':' act')};
  function fxSet(){if(!ctx)return;nodes.bass.gain.value=fx.bass?9:0;nodes.treb.gain.value=fx.treb?6:0;if(nodes.pan&&!fx.s8d)nodes.pan.pan.value=0}
  function tg(id,k){$(id).onclick=function(){fx[k]=!fx[k];this.className=fx[k]?'act':'';fxSet()}}tg('f1','bass');tg('f2','treb');tg('f3','s8d');
 var TM=[0,5,10,15,30],lastTl='';
 function tmrLabel(){var t='TIMER SLEEP';if(sleepAt){t='SLEEP '+fmt(Math.max(0,(sleepAt-Date.now())/1000))}if(t!==lastTl){lastTl=t;$('tmr').textContent=t}$('tmr').className='tmr'+(sleepAt?' act':'')}
  $('tmr').onclick=function(){sleepIdx=(sleepIdx+1)%TM.length;sleepAt=TM[sleepIdx]?Date.now()+TM[sleepIdx]*60000:0;tmrLabel();flash(TM[sleepIdx]?('Music stop automatic mein '+TM[sleepIdx]+' minute'):'Timer sleep turned OFF')};
 $('inb').onclick=function(){$('inf').className='inf show'};$('inx').onclick=function(){$('inf').className='inf'};
  function sizeCv(){var w=cv.clientWidth,h=cv.clientHeight;if(cv.width!==w*dpr){cv.width=w*dpr;cv.height=h*dpr}}
  var sv=0;
  function draw(){sizeCv();var w=cv.width,h=cv.height,bw=w/BARS,gap=bw*.38,p=sv,i;g.clearRect(0,0,w,h);
    for(i=0;i<BARS;i++){var bh=Math.max(4*dpr,peaks[i]*h*.92),x=i*bw+gap/2,y=(h-bh)/2,on=(i+.5)/BARS<=p;g.fillStyle=on?'rgb(${accent})':'rgba(255,255,255,.22)';
      g.beginPath();var r=Math.min(bw-gap,6*dpr)/2;g.moveTo(x+r,y);g.arcTo(x+bw-gap,y,x+bw-gap,y+bh,r);g.arcTo(x+bw-gap,y+bh,x,y+bh,r);g.arcTo(x,y+bh,x,y,r);g.arcTo(x,y,x+bw-gap,y,r);g.closePath();g.fill()}
    g.fillStyle='#fff';g.fillRect(Math.max(0,Math.min(w-2*dpr,p*w-dpr)),0,2*dpr,h)}
  function tPos(e){var r=cv.getBoundingClientRect();return Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*dur()}
  var wv=$('wv'),tip=$('tip');
  wv.addEventListener('pointerdown',function(e){dragging=true;try{wv.setPointerCapture(e.pointerId)}catch(x){}dragT=tPos(e);tip.style.display='block'});
  wv.addEventListener('pointermove',function(e){if(!dragging)return;dragT=tPos(e);tip.textContent=fmt(dragT);tip.style.left=(dragT/dur()*100)+'%'});
  function endDrag(){if(!dragging)return;dragging=false;tip.style.display='none';seek(dragT)}
  wv.addEventListener('pointerup',endDrag);wv.addEventListener('pointercancel',endDrag);
  function chkMq(){var m=$('mq'),s=$('mqs');m.className='mq';if(s.offsetWidth-46>m.clientWidth+2){m.style.setProperty('--d',Math.max(7,s.offsetWidth/42)+'s');m.className='mq go'}}
  setTimeout(chkMq,150);
  for(var k=0;k<7;k++){var d=document.createElement('div');d.className='pt';var sz=2+Math.random()*3;d.style.cssText='width:'+sz+'px;height:'+sz+'px;left:'+(8+Math.random()*84)+'%;top:'+(40+Math.random()*50)+'%;animation-duration:'+(5+Math.random()*5)+'s;animation-delay:'+(Math.random()*5)+'s';pl.appendChild(d)}
  var circ=213.6;
  var lt=performance.now(),svInit=true;
  function smooth(){var now=performance.now(),dt=Math.min(.1,(now-lt)/1000);lt=now;var d=dur()||1,tg=Math.max(0,Math.min(1,(dragging?dragT:pos())/d));
    if(svInit){sv=tg;svInit=false;return}
    sv+=(tg-sv)*(1-Math.exp(-dt*(dragging?35:8)));if(Math.abs(tg-sv)<.0004)sv=tg}
  function tick(){var p=pos(),d=dur();if(!dragging){$('ct').textContent=fmt(p)}else{$('ct').textContent=fmt(dragT)}
    smooth();
    $('ring').style.strokeDashoffset=String(circ*(1-sv));
    if(fx.s8d&&nodes.pan&&ctx)nodes.pan.pan.value=Math.sin(ctx.currentTime*.9)*.9;
    tmrLabel();if(sleepAt&&Date.now()>=sleepAt){sleepAt=0;sleepIdx=0;tmrLabel();flash('Timer sleep complete, Music stopped');if(playing){if(nodes.gain){nodes.gain.gain.setTargetAtTime(0,ctx.currentTime,.4)}setTimeout(function(){pause();applyVol()},1500)}}
 draw();requestAnimationFrame(tick)}
 tick();setUI();
})();
</script>`
}

// ---------------------------------------------------------------- talash
const hhmmssToSec = (t) => String(t || '').split(':').reverse().reduce((a, v, i) => a + (parseInt(v, 10) || 0) * 60 ** i, 0)

function normVideo(v) {
  const sec = Number(v.duration?.seconds ?? v.seconds) || hhmmssToSec(v.timestamp || v.duration?.timestamp)
  return {
    url: v.url || (v.videoId ? `https://www.youtube.com/watch?v=${v.videoId}` : ''),
    title: v.title || 'Music',
    duration: v.timestamp || v.duration?.timestamp || fmtTime(sec),
    duration_seconds: sec,
    thumbnail: v.thumbnail || v.image,
    views: v.views,
    author: { name: v.author?.name || 'YouTube' }
  }
}

async function findTrack(query) {
  const id = extractVideoId(query)
  if (id) {
    try {
      const v = await yts({ videoId: id })
      if (v && (v.title || v.url)) return normVideo({ ...v, url: v.url || `https://www.youtube.com/watch?v=${id}` })
    } catch (_) {}
    return normVideo({ videoId: id, title: 'Music', timestamp: '', thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` })
  }
  const search = await yts(query)
  const list = ((search && search.videos) || []).slice(0, 10).map(normVideo).filter((v) => v.url)
  if (!list.length) return null
  // utamakan gana normal (<= 12 minute); hindari mix / siaran lamba agar maujood hai Options doosra
  return list.find((v) => v.duration_seconds > 0 && v.duration_seconds <= 720) || list[0]
}

// ---------------------------------------------------------------- bhejein Card
async function sendCard(sock, from, msg, html, label) {
  if (richui && typeof richui.sendHtml === 'function') return richui.sendHtml(sock, from, html, label)
  if (richsend && typeof richsend.sendHtml === 'function') return richsend.sendHtml(sock, from, html, { label, quoted: msg })
  throw new Error('module Card rich nahi Available')
}

// ---------------------------------------------------------------- Process bunyadi
const cooldowns = new Map()
const busy = new Set()

async function processTrack({ sock, msg, from, react, reply }, track) {
  const c = cfg()
  const durationSec = track.duration_seconds || 180
  const clipSec = Math.min(Number(c.maxSec) || 270, durationSec)
  const cleanTitle = String(track.title || 'Music').replace(/\(Official.*?\)|\[Official.*?\]|\(Lyric.*?\)|\[Lyric.*?\]/gi, '').trim() || 'Music'
  const cleanArtist = String(track.author?.name || 'YouTube').replace(/VEVO|Topic/gi, '').replace(/\s*-\s*$/, '').trim() || 'YouTube'

  // download karein audio & thumbnail walking bersamaan
  const audioP = downloadAudio(track)
  audioP.catch(() => {})
  const thumbP = fetchThumb(track.thumbnail)

  // Card Location chota (unwan + thumbnail) ke taur par pratinjau; bheja gaya zyada pehle taake urutannya neat
  const previewP = c.preview === false ? Promise.resolve() : (async () => {
    try {
      let jt = (await thumbP) || null
      if (jt && jt.length > 30000 && sharp) {
        try { jt = await sharp(jt).resize(260, 260, { fit: 'cover' }).jpeg({ quality: 60 }).toBuffer() } catch (_) {}
      }
      await sock.sendMessage(from, {
        location: {
          degreesLatitude: 0,
          degreesLongitude: 0,
          name: String(track.title || '').replace(/\s+/g, ' ').trim().slice(0, 70),
          address: `${cleanArtist} • ${track.duration || '-'}`,
          ...(jt ? { jpegThumbnail: jt } : {})
        }
      }, { quoted: msg })
    } catch (_) {}
  })()

  await react('⏬')
  const [rawAudio, thumb] = await Promise.all([audioP, thumbP])

  let sent = false
  try {
    const budgetBytes = Math.floor(c.maxB64 * 3 / 4) - 4000
    let kbps = Math.max(8, Math.min(24, Math.floor((budgetBytes * 8 / clipSec / 1000) * 0.97)))
    let audioDataUri = '', usedBitrate = OPUS_BITRATE
    for (let attempt = 0; attempt < 6; attempt++) {
      const compressed = await compressOpus(rawAudio, `${kbps}k`, clipSec)
      usedBitrate = `${kbps}k`
      audioDataUri = `data:${OPUS_MIME};base64,${compressed.toString('base64')}`
      if (audioDataUri.length <= c.maxB64) break
      if (kbps <= 8) break
      kbps = Math.max(8, Math.min(kbps - 1, Math.floor(kbps * Math.pow(c.maxB64 / audioDataUri.length, 0.35))))
    }
    if (audioDataUri.length > c.maxB64) throw new Error('Gana bohot lamba hai ke liye bheja gaya ke taur par player.')

    const accent = await accentFrom(thumb)
    const html = buildPlayerHtml(
      { title: cleanTitle, artist: cleanArtist },
      { thumb: toDataUri(thumb), audioDataUri, totalSec: clipSec, fullSec: durationSec, accent, info: { views: track.views }, bitrate: usedBitrate }
    )
    await previewP
    await react('▶️')
    await sendCard(sock, from, msg, html, `Now Playing ${cleanTitle}`)
    sent = true
  } catch (e) {
    console.error('[splay] Card nakaam:', e?.message || e)
    if (c.fallbackAudio === false) throw e
  }

  if (!sent) {
    // Reserve: audio normal (MP3) taake gana Fixed pahunch gaya
    await previewP
    const mp3 = await toMp3(rawAudio)
    await sock.sendMessage(from, { audio: mp3, mimetype: 'audio/mpeg', fileName: `${cleanTitle.slice(0, 80)}.mp3` }, { quoted: msg })
  }
  await react('✅')
}

module.exports = {
  name: 'splay',
  command: ['splay', 'splayer', 'spotifyplayer'],
  category: 'downloader',
  desc: 'Play Music ke sath pemutar Rich HTML bergaya Spotify',
  usage: '<unwan gana | link youtube>',
  run: async (ctx) => {
    const { from, sender, args, text, prefix, command, react, reply } = ctx
    const query = String(text || (args && args.join(' ')) || '').trim()
    if (!query) {
      return reply(
        `*SPOTIFY PLAYER (RICH HTML)*\n\n` +
        `Istemal ka tareeqa:\n• ${prefix}${command || 'splay'} <unwan gana | link youtube>\n\n` +
        `Misaal:\n${prefix}${command || 'splay'} asmalibrasi`
      )
    }

    const c = cfg()
    const key = sender || from
    const now = Date.now()
    if (busy.has(key)) return reply('Gana pehle wala abhi bhi processed, intezar karein pahunch gaya khatam ya.')
    const wait = (cooldowns.get(key) || 0) - now
    if (wait > 0) return reply(`Intezar karein ${Math.ceil(wait / 1000)} second dobara pehle use karta hai *${prefix}${command || 'splay'}* dobara.`)

    busy.add(key)
    cooldowns.set(key, now + (Number(c.cooldown) || 0) * 1000)
    if (cooldowns.size > 2000) for (const [k, t] of cooldowns) if (t <= now) cooldowns.delete(k)
    try {
      await react('⏳')
      const track = await findTrack(query)
      if (!track) throw new Error('Gana nahi mila di YouTube.')
      await processTrack(ctx, track)
    } catch (err) {
      console.error('[splay]', err?.message || err)
      await react('❌')
      return reply(`Process karne mein nakami hui gana.\n\n${err?.message || err}`)
    } finally {
      busy.delete(key)
    }
  }
}

Object.defineProperty(module.exports, '__test', { value: { buildPlayerHtml, findAudioLink, sniffAudio, extractVideoId, normVideo }, enumerable: false })
