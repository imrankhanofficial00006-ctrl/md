// cr: Abdul MD
// Fasad download media: cobalt (agar filled owner) -> ytultra (sirf YouTube) -> yt-dlp (automatic). Istemal hota hai .ytmp3, .ytmp4, .ig, .play
const fs = require('fs')
const config = require('../config')
const dl = require('./downloader')
const ytdlp = require('./ytdlp')
const ytultra = require('./ytultra')
const cobaltpool = require('./cobaltpool')
const scrapers = require('./scrapers')
const scriptmind = require('./scriptmind')
const mediafix = require('./mediafix')
const tiktokmobile = require('./tiktokmobile')

const MIME = { mp3: 'audio/mpeg', m4a: 'audio/mp4', opus: 'audio/ogg; codecs=opus', ogg: 'audio/ogg', aac: 'audio/aac', webm: 'audio/webm' }
const safe = (s) => String(s || '').replace(/[\\/:*?"<>|\n\r]+/g, ' ').trim().slice(0, 80)

// Susun media jo ho chuka divalidasi: merge karein video-sirf + audio-sirf, buang audio lepas, rapikan duplikat quality.
async function assemble(got, { single }) {
  const hasSound = (g) => g.info.type === 'video' && g.info.hasAudio !== false
  const videoOnly = got.filter((g) => g.info.type === 'video' && g.info.hasAudio === false)
  const audioOnly = got.filter((g) => g.info.type === 'audio')
  let mergedVideo = null
  if (!got.some(hasSound) && videoOnly.length) {
    mergedVideo = { buffer: videoOnly[0].buffer, kind: 'video' }
    if (audioOnly.length && mediafix.hasFfmpeg()) {
      try {
        mergedVideo = { buffer: await mediafix.mux(videoOnly[0].buffer, audioOnly[0].buffer), kind: 'video' }
      } catch (e) {
        console.log('[MEDIADL] nakaam merging video+audio:', e.message)
      }
    }
  }
  const out = []
  let usedMerged = false
  for (const g of got) {
    if (g.info.type === 'image') out.push({ buffer: g.buffer, kind: 'image', ext: g.info.ext === 'jpg' ? 'jpg' : g.info.ext })
    else if (hasSound(g)) out.push({ buffer: g.buffer, kind: 'video' })
    else if (g.info.type === 'video' && mergedVideo && !usedMerged) {
      out.push(mergedVideo)
      usedMerged = true
    }
  }
  if (!single) return out
  // reel/story = ek media: lein video Biggest (quality Highest), agar nahi maujood hai lein tasveer pehla
  const vids = out.filter((o) => o.kind === 'video').sort((a, b) => b.buffer.length - a.buffer.length)
  return vids.length ? [vids[0]] : out.slice(0, 1)
}

// Bhejein nateeja unduhan chat mein. Engine tried berurutan; sab Failure dikumpulkan ke liye diagnosis.
// Order: cobalt ka owner -> ytultra (YouTube) -> cobalt komunitas -> yt-dlp
async function fetchAndSend(sock, from, msg, url, { audio = false, playlist = false, max = 10, caption } = {}) {
  const fails = []
  const isYt = dl.hostIs(url, ['youtube.com', 'youtu.be'])
  const sendUrl = async (u, filename, kind, { audioUrl } = {}) => {
    const { buffer } = await dl.fetchBuffer(u)
    if (buffer.length < 10000) throw new Error('file bohot chota hai, possibility nahi hai media')
    const info = mediafix.inspect(buffer)
    if (info.type === 'invalid') throw new Error('File nahi hai media jo valid')
    const base = String(safe(filename) || 'media').replace(/\.[a-z0-9]{2,4}$/i, '')
    if (kind === 'audio') {
      const a = await mediafix.audio(buffer) // kenali format asli, tabdeel karein ke MP3 agar zaroorat hai
      return dl.sendBuffer(sock, from, msg, a.buffer, 'audio', { filename: `${base}.${a.ext}`, caption, mime: a.mime })
    }
    if (kind === 'video') {
      if (info.type !== 'video') throw new Error('File nahi hai video')
      let data = buffer
      // Video baghair trek awaz (DASH: tasveer & awaz Separate) Nahi ijazat bheja gaya kya maujoodgi -> hasilnya bisu.
      // Merge karein ke sath audio Separate; agar nahi sakta hai, lempar error taake Engine agla / Next (aakhirkar yt-dlp) tried.
      if (info.hasAudio === false) {
        if (!audioUrl) throw new Error('video baghair awaz (sirf trek tasveer), Engine dilewati')
        if (!mediafix.hasFfmpeg()) throw new Error('video baghair awaz aur ffmpeg nahi maujood hai ke liye merging')
        const au = (await dl.fetchBuffer(audioUrl)).buffer
        if (mediafix.inspect(au).type === 'invalid') throw new Error('audio Separate nahi hai media jo valid')
        data = await mediafix.mux(buffer, au)
        if (mediafix.inspect(data).hasAudio === false) throw new Error('nateeja gabungan abhi bhi baghair awaz')
      }
      const v = await mediafix.video(data)
      return dl.sendBuffer(sock, from, msg, v.buffer, 'video', { filename: `${base}.${v.ext}`, caption })
    }
    return dl.sendBuffer(sock, from, msg, buffer, kind, { filename: `${base}.jpg`, caption })
  }

  // 1) cobalt ka owner
  if (dl.hasCobalt()) {
    try {
      const { items } = await dl.cobalt(url, { audio })
      const list = items.slice(0, max)
      for (let i = 0; i < list.length; i++) await dl.sendItem(sock, from, msg, list[i], i === 0 ? caption : undefined)
      return list.length
    } catch (err) {
      fails.push(`cobalt: ${err.message}`)
    }
  }

  // 1b) Multi-API Keyless YouTube Resolver (btch + siputzx + vreden + davidcyril + giftedtech + ryzendesu + agatz + savetube)
  if (isYt) {
    try {
      const ytMod = require('./youtube')
      const got = await ytMod.resolveDownload(url, audio ? 'mp3' : 'mp4')
      if (got && got.buffer && got.buffer.length > 8192) {
        const base = String(safe(got.title) || 'youtube').replace(/\.[a-z0-9]{2,4}$/i, '')
        if (audio) {
          const a = await mediafix.audio(got.buffer).catch(() => ({ buffer: got.buffer, ext: 'mp3', mime: 'audio/mpeg' }))
          await dl.sendBuffer(sock, from, msg, a.buffer, 'audio', { filename: `${base}.${a.ext || 'mp3'}`, caption, mime: a.mime || 'audio/mpeg' })
        } else {
          const v = await mediafix.video(got.buffer).catch(() => ({ buffer: got.buffer, ext: 'mp4' }))
          await dl.sendBuffer(sock, from, msg, v.buffer, 'video', { filename: `${base}.${v.ext || 'mp4'}`, caption })
        }
        console.log(`[MEDIADL] YouTube kamyab via ${got.provider}`)
        return 1
      }
    } catch (err) {
      fails.push(`yt-multi: ${err.message}`)
    }
  }

  // 2-0) YouTube: sab Engine tried PARALEL, jo pehla sakta hai link seedha istemal hota hai (door zyada tez se berurutan)
  if (isYt) {
    const racers = []
    if (config.downloader?.scriptmind !== false) racers.push(['scriptmind', async () => {
      const r = await scriptmind.resolve(url)
      const target = audio ? r.audio : r.video
      if (!target) throw new Error('nahi maujood hai URL')
      return { url: target, title: r.title, audioUrl: r.hasSeparate ? r.audio : null }
    }])
    if (config.downloader?.ytultra !== false) racers.push(['ytultra', async () => {
      const { title, medias } = await ytultra.fetchMedias(url)
      const m = ytultra.pick(medias, { audio })
      if (!m) throw new Error('nahi maujood hai media cocok')
      return { url: m.url, title }
    }])
    if (audio) racers.push(['savetube', async () => { const r = await require('./savetube').audio(url); return { url: r.url, title: r.title } }])
    racers.push(['loaderto', async () => { const r = await require('./loaderto').get(url, audio ? 'mp3' : '720'); return { url: r.url, title: r.title } }])
    if (!audio) racers.push(['izuka', async () => {
      const axios = require('axios')
      const { data } = await axios.get(`https://my.izuka-api.xyz/api/downloader/ytmp4?url=${encodeURIComponent(url)}`, { timeout: 11000 })
      const vids = (data?.result?.video_normal || []).filter((v) => v.ext === 'mp4' && v.url).sort((a, b) => parseInt(b.quality) - parseInt(a.quality))
      // utamakan <=720p taake tez Sent
      const pick = vids.find((v) => parseInt(v.quality) <= 720) || vids[0]
      if (!pick) throw new Error('nahi maujood hai video')
      return { url: pick.url, title: data?.result?.title }
    }])
    const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))])
    const tried = new Set()
    // lein kandidat ek per ek ke mutabiq kaun jo khatam duluan; agar unduhan nakaam aage barhein ke kandidat agla / Next
    const pending = new Map(racers.map(([label, fn]) => [label, withTimeout(fn(), 14000).then((r) => ({ label, r }), (e) => ({ label, e }))]))
    while (pending.size) {
      const got = await Promise.race(pending.values())
      pending.delete(got.label)
      tried.add(got.label)
      if (got.e) { fails.push(`${got.label}: ${got.e.message}`); continue }
      try {
        await sendUrl(got.r.url, `${safe(got.r.title) || 'media'}.${audio ? 'mp3' : 'mp4'}`, audio ? 'audio' : 'video', { audioUrl: got.r.audioUrl })
        return 1
      } catch (err) {
        fails.push(`${got.label}: ${err.message}`)
      }
    }
  }


  // 2b) scraper per situs: TikTok (mobile API, snaptik) / Instagram (savefromins, instaloadr)
  const tikwmEngine = async (u) => {
    const r = await dl.tiktok(u)
    if (audio) {
      if (!r.audio) throw new Error('TikWM audio nahi mila')
      return { items: [{ kind: 'audio', urls: [r.audio] }] }
    }
    const items = r.images.length
      ? r.images.map((x) => ({ kind: 'image', urls: [x] }))
      : [{ kind: 'video', urls: [r.video, r.sdVideo].filter(Boolean) }]
    if (!items.length || !items[0].urls.length) throw new Error('TikWM video nahi mila')
    return { items }
  }
  const tiktokEngine = async (u) => {
    const r = await tiktokmobile.scrape(u)
    if (audio) {
      if (!r.music) throw new Error('TikTok audio nahi mila')
      return { items: [{ kind: 'audio', urls: [r.music], headers: tiktokmobile.DOWNLOAD_HEADERS }] }
    }
    const items = r.isSlideshow
      ? r.images.map((x) => ({ kind: 'image', urls: [x], headers: tiktokmobile.DOWNLOAD_HEADERS }))
      : [{ kind: 'video', urls: r.videoUrls, headers: tiktokmobile.DOWNLOAD_HEADERS }]
    return { items }
  }
  const siteEngines = scrapers.supports.tiktok(url)
    ? [['tikwm', tikwmEngine], ['tiktok', tiktokEngine], ['snaptik', scrapers.snaptik]]
    : scrapers.supports.instagram(url)
      ? [['savefromins', scrapers.savefromins], ['instaloadr', scrapers.instaloadr]]
      : []
  if (config.downloader?.scrapers !== false && (!audio || scrapers.supports.tiktok(url))) {
    for (const [label, engine] of siteEngines) {
      try {
        const { items } = await engine(url)
        const list = items.slice(0, Math.max(max, 1) + 3)
        const got = []
        for (const it of list) {
          let buffer = null
          let lastErr
          for (const candidate of it.urls || [it.url]) {
            try {
              const r = await dl.fetchBuffer(candidate, it.headers)
              if (r.buffer.length < 3000) throw new Error('file bohot chota hai')
              buffer = r.buffer
              break
            } catch (e) {
              lastErr = e
            }
          }
          if (!buffer) {
            if (!got.length && it === list[list.length - 1]) throw lastErr || new Error('sab URL unduhan nakaam')
            continue
          }
          const info = mediafix.inspect(buffer) // buang HTML/JSON/File damaged
          if (info.type === 'invalid') {
            console.log(`[MEDIADL] ${label}: File nahi hai media (${buffer.length} byte), dilewati`)
            continue
          }
          if (got.some((g) => g.buffer.length === buffer.length && g.buffer.equals(buffer))) continue // duplikat exact
          got.push({ buffer, info })
        }
        if (audio) {
          const aud = got.find((g) => g.info.type === 'audio' || g.info.hasAudio)
          if (!aud) throw new Error('nahi maujood hai audio jo valid')
          const a = await mediafix.audio(aud.buffer)
          await dl.sendBuffer(sock, from, msg, a.buffer, 'audio', { filename: `audio.${a.ext}`, caption, mime: a.mime })
          return 1
        }
        const media = await assemble(got, { single: /instagram\.com\/(reel|reels|tv|stories)\//i.test(url) })
        if (!media.length) throw new Error('nahi maujood hai media jo valid (sirf audio / File damaged)')
        const bufs = media.slice(0, max)
        for (let i = 0; i < bufs.length; i++) {
          const b = bufs[i]
          const payload = b.kind === 'video' ? await mediafix.video(b.buffer) : { buffer: b.buffer, ext: b.ext || 'jpg' }
          await dl.sendBuffer(sock, from, msg, payload.buffer, b.kind, { filename: `media-${i + 1}.${payload.ext}`, caption: i === 0 ? caption : undefined })
        }
        return bufs.length
      } catch (err) {
        fails.push(`${label}: ${err.message}`)
      }
    }
  }

  // 2z) btch-downloader universal fallback (TikTok, IG, FB, Twitter/X, Pinterest, MediaFire, GDrive)
  if (!isYt) {
    try {
      const btch = require('btch-downloader')
      let hit = null
      if (/tiktok\.com|vt\.tiktok/i.test(url) && btch.tiktok) {
        const r = await btch.tiktok(url)
        const u = audio ? (r?.audio?.[0] || r?.audio) : (r?.video?.[0] || r?.video)
        if (u) hit = { url: u, name: r?.title || 'tiktok' }
      } else if (/instagram\.com/i.test(url) && btch.igdl) {
        const r = await btch.igdl(url)
        const u = Array.isArray(r) ? r[0]?.url : (r?.result?.[0]?.url || r?.url)
        if (u) hit = { url: u, name: 'instagram' }
      } else if (/facebook\.com|fb\.watch|fb\.com/i.test(url) && btch.fbdown) {
        const r = await btch.fbdown(url)
        const u = r?.HD || r?.Normal_video || r?.hd || r?.sd || r?.url
        if (u) hit = { url: u, name: 'facebook' }
      } else if (/twitter\.com|x\.com/i.test(url) && btch.twitter) {
        const r = await btch.twitter(url)
        const u = Array.isArray(r?.url) ? (r.url[0]?.hd || r.url[0]?.sd || r.url[0]) : (r?.url || r?.hd || r?.sd)
        if (u) hit = { url: u, name: 'twitter' }
      }
      if (hit && typeof hit.url === 'string' && /^https?:\/\//i.test(hit.url)) {
        await sendUrl(hit.url, `${safe(hit.name)}.${audio ? 'mp3' : 'mp4'}`, audio ? 'audio' : 'video')
        console.log('[MEDIADL] kamyab ke zariye btch-downloader')
        return 1
      }
    } catch (err) {
      fails.push(`btch: ${err.message}`)
    }
  }

  // 3) cobalt komunitas (Road se server doosra, kebal block karein IP server bot)
  if (config.downloader?.cobaltPool !== false && cobaltpool.supports(url)) {
    try {
      const r = await cobaltpool.resolve(url, { audio })
      await sendUrl(r.url, r.filename, audio ? 'audio' : 'video')
      console.log(`[MEDIADL] kamyab ke zariye cobalt komunitas: ${r.instance}`)
      return 1
    } catch (err) {
      fails.push(`cobalt: ${err.message}`)
    }
  }

  // 4) yt-dlp
  let res
  try {
    res = await ytdlp.download(url, { audio, playlist, max })
  } catch (err) {
    console.log('[MEDIADL] sab Engine nakaam:', fails.join(' | '), '|', err.message)
    const detail = fails.length ? `\n\n_Detail: ${fails.map((f) => f.slice(0, 80)).join(' • ')}_` : ''
    throw new Error(`${err.message}${detail}`)
  }
  try {
    let n = 0
    for (let i = 0; i < res.files.length && i < max; i++) {
      const f = res.files[i]
      await dl.sendBuffer(sock, from, msg, fs.readFileSync(f.file), f.kind, {
        filename: `${safe(res.title) || 'media'}.${f.ext}`,
        caption: i === 0 ? caption : undefined,
        mime: f.kind === 'audio' ? MIME[f.ext] : undefined
      })
      n++
    }
    return n
  } finally {
    res.cleanup()
  }
}

// Note status ke liye show kiya gaya mein Card .play (khali = Ready istemal karein)
function readiness() {
  if (dl.hasCobalt()) return ''
  const s = ytdlp.status()
  if (s.installed) return ''
  if (s.canInstall) return '' // hoga installed automatic waqt pehla istemal hota hai
  return `⚠️ Downloader abhi nahi Ready. ${ytdlp.installHelp()}`
}

module.exports = { fetchAndSend, readiness, config }
