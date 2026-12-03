// cr: Abdul MD
// lib/haimiya/playch.js — pengganti lib/scrape/playch.js bot asal: talash YouTube, download karein audio Savetube, tabdeel karein ke awaz note (opus).
'use strict'
const yt = require("../../youtube.js")
const savetube = require("../../savetube.js")
const ffm = require("../../ffm.js")

// -> [{ title, link, channel, ... }]
async function searchYoutube(query) {
  const list = await yt.search(String(query), 5)
  return (list || []).map((v) => ({ ...v, link: v.url }))
}

const axios = require('axios')
const fs = require('fs')

const UA = 'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36'
const looksBad = (buf) => {
  if (!buf || buf.length < 2048) return 'file empty / bohot chota hai'
  const head = buf.subarray(0, 64).toString('utf8').trimStart().toLowerCase()
  return head.startsWith('<') || head.startsWith('{') ? 'server send kar raha hai Page error' : ''
}
async function fetchBuf(url) {
  const dlMod = require("../../downloader.js")
  const { buffer: buf } = await dlMod.fetchBuffer(url)
  const bad = looksBad(buf)
  if (bad) throw new Error(bad)
  return buf
}

// Download karein audio YouTube ke sath kuch Engine berurutan pahunch gaya maujood hai jo sahi-sahi menghasilkan file audio.
// -> { title, download_url, buffer }
async function downloadYoutube(link) {
  const errs = []
  const engines = [
    ['yt-multi', async () => {
      const got = await yt.resolveDownload(link, 'mp3')
      if (!got?.buffer || looksBad(got.buffer)) throw new Error('yt-multi unavailable')
      return { title: got.title, buffer: got.buffer, url: got.url }
    }],
    ['savetube', async () => { const r = await savetube.audio(link); return { title: r.title, buffer: await fetchBuf(r.url), url: r.url } }],
    ['loader', async () => { const r = await require("../../loaderto.js").get(link, 'mp3'); return { title: r.title, buffer: await fetchBuf(r.url), url: r.url } }],
    ['ytultra', async () => {
      const u = require("../../ytultra.js"); const { title, medias } = await u.fetchMedias(link); const m = u.pick(medias, { audio: true })
      if (!m) throw new Error('media audio nahi maujood hai'); return { title, buffer: await fetchBuf(m.url), url: m.url }
    }],
    ['yt-dlp', async () => {
      const r = await require("../../ytdlp.js").download(link, { audio: true })
      try { const f = r.files[0].file; const buffer = fs.readFileSync(f); const bad = looksBad(buffer); if (bad) throw new Error(bad); return { title: r.title, buffer, url: '' } } finally { try { r.cleanup() } catch {} }
    }]
  ]
  for (const [name, fn] of engines) {
    try {
      const r = await fn()
      console.log(`[PLAYCH] audio via ${name} (${r.buffer.length} byte)`)
      return { title: r.title, download_url: r.url, buffer: r.buffer }
    } catch (e) {
      errs.push(`${name}: ${e.message}`)
      console.log(`[PLAYCH] ${name} gagal: ${e.message}`)
    }
  }
  throw new Error('Sab Engine download karein nakaam (' + errs.join('; ') + ')')
}

// buffer audio kya sirf -> OGG/Opus mono (awaz note). Koshish karein kuch encoder opus; ffmpeg default Package istemal hota hai agar ffmpeg System nakaam.
async function Toptt(buffer) {
  const buf = Buffer.from(buffer)
  if (buf.length < 2048) throw new Error('Audio nateeja unduhan khali / bohot chota hai (link Savetube Expired)')
  const head = buf.subarray(0, 64).toString('utf8').trimStart().toLowerCase()
  if (head.startsWith('<') || head.startsWith('{')) throw new Error('Server bhej raha Page error, nahi hai file audio')
  const attempts = [
    ['-c:a', 'libopus', '-b:a', '48k', '-application', 'voip'],
    ['-c:a', 'libopus', '-b:a', '48k'],
    ['-c:a', 'opus', '-strict', '-2', '-b:a', '48k']
  ]
  let last
  for (const enc of attempts) {
    try {
      return await ffm.run(buf, 'ogg', (i, o) => ['-i', i, '-vn', '-map_metadata', '-1', ...enc, '-ac', '1', '-ar', '48000', '-f', 'ogg', o], 120000)
    } catch (e) {
      last = e
      if (e.message === 'timeout') break
    }
  }
  throw new Error('Nakaam convert ke awaz note: ' + (last && last.message))
}

module.exports = { searchYoutube, downloadYoutube, Toptt }
