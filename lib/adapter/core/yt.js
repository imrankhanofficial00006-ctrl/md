// cr: Abdul MD
// lib/adapter/core/yt.js — Kernel YouTube Search & Multi-Engine Download Helper
'use strict'
const axios = require('axios')
const yt = require("../../youtube.js")
const loader = require("../../loaderto.js")
const savetube = require("../../savetube.js")

async function searchYouTube(query) {
  const r = await yt.search(String(query), 1)
  return r && r[0] ? r[0] : null
}

async function sizeOf(url) {
  try {
    const h = await axios.head(url, { timeout: 10000, maxRedirects: 5 })
    const n = Number(h.headers['content-length'])
    return Number.isFinite(n) && n > 0 ? n : 0
  } catch {
    return 0
  }
}

// format: 'mp3' | '360' | '480' | '720' | '1080'
async function download(url, format = 'mp3') {
  const isAudio = String(format).toLowerCase() === 'mp3' || String(format).toLowerCase() === 'audio'
  // 1) Fast multi-engine keyless resolver (Innertube + btch + savetube + multi-API)
  try {
    const got = await yt.resolveDownload(url, isAudio ? 'mp3' : 'mp4')
    if (got?.url) {
      return {
        downloadUrl: got.url,
        title: got.title || 'YouTube',
        thumb: yt.thumbOf(yt.videoIdFrom(url) || ''),
        buffer: got.buffer,
        file: { contentLength: got.buffer?.length || (await sizeOf(got.url)) }
      }
    }
  } catch {}
  // 2) Savetube fallback
  try {
    const r = isAudio ? await savetube.audio(url) : await savetube.video(url, format)
    return { downloadUrl: r.url, title: r.title, thumb: yt.thumbOf(yt.videoIdFrom(url) || ''), file: { contentLength: await sizeOf(r.url) } }
  } catch {}
  // 3) Loader.to fallback
  const r = await loader.get(url, format)
  return { downloadUrl: r.url, title: r.title, thumb: r.thumb, file: { contentLength: await sizeOf(r.url) } }
}

module.exports = { searchYouTube, download }
