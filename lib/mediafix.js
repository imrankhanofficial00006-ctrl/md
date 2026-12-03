// cr: Abdul MD
// Make sure karein file media sakta hai played WhatsApp: kenali format asli se fill karein file, tabdeel karein agar zaroorat hai.
const ffm = require('./ffm')
const { spawnSync } = require('child_process')

let ff
const hasFfmpeg = () => (ff ??= (() => { try { return spawnSync(ffm.resolveBin('ffmpeg'), ['-version']).status === 0 } catch { return false } })())

// 'mp3' | 'm4a' | 'mp4' | 'ogg' | 'webm' | 'wav' | 'namaloom' (se magic bytes)
function sniff(buf) {
  if (!buf || buf.length < 12) return 'unknown'
  if (buf.slice(0, 3).toString() === 'ID3') return 'mp3'
  if (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0) return 'mp3'
  if (buf.slice(4, 8).toString() === 'ftyp') {
    const brand = buf.slice(8, 12).toString()
    return /^(M4A|M4B|mp42isom)$/.test(brand) || brand.startsWith('M4A') ? 'm4a' : 'mp4'
  }
  if (buf.slice(0, 4).toString() === 'OggS') return 'ogg'
  if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) return 'webm'
  if (buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WAVE') return 'wav'
  return 'unknown'
}

const AUDIO_MIME = { mp3: 'audio/mpeg', m4a: 'audio/mp4', mp4: 'audio/mp4', ogg: 'audio/ogg; codecs=opus', wav: 'audio/wav' }

// Return karein { buffer, mime, ext } jo Safe played. WebM/Ogg/WAV dikonversi ke MP3 agar ffmpeg Available.
async function audio(buffer) {
  const t = sniff(buffer)
  if (t === 'mp3' || t === 'm4a' || t === 'mp4') return { buffer, mime: AUDIO_MIME[t], ext: t === 'mp3' ? 'mp3' : 'm4a' }
  if (hasFfmpeg()) {
    try {
      const out = await ffm.run(buffer, 'mp3', (i, o) => ['-i', i, '-vn', '-c:a', 'libmp3lame', '-b:a', '128k', o], 120000)
      if (out.length > 5000) return { buffer: out, mime: 'audio/mpeg', ext: 'mp3' }
    } catch (e) {
      console.log('[MEDIAFIX] Convert audio nakaam:', e.message)
    }
  }
  return { buffer, mime: AUDIO_MIME[t] || 'audio/mpeg', ext: t === 'unknown' ? 'mp3' : t }
}

// Video WebM/MKV tabdeel kiya gaya ke MP4 (H.264/AAC) agar sakta hai; agar nakaam bhejein kya maujoodgi.
async function video(buffer) {
  const t = sniff(buffer)
  if (t === 'mp4' || t === 'm4a') return { buffer, ext: 'mp4' }
  if ((t === 'webm' || t === 'unknown') && hasFfmpeg()) {
    try {
      const out = await ffm.run(buffer, 'mp4', (i, o) => ['-i', i, '-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', o], 240000)
      if (out.length > 5000) return { buffer: out, ext: 'mp4' }
    } catch (e) {
      console.log('[MEDIAFIX] Convert video nakaam:', e.message)
    }
  }
  return { buffer, ext: 'mp4' }
}

function imageType(b) {
  if (!b || b.length < 12) return null
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg'
  if (b[0] === 0x89 && b.slice(1, 4).toString() === 'PNG') return 'png'
  if (b.slice(0, 4).toString() === 'GIF8') return 'gif'
  if (b.slice(0, 4).toString() === 'RIFF' && b.slice(8, 12).toString() === 'WEBP') return 'webp'
  return null
}

// Type trek MP4 se Box "hdlr": 'vide' (tasveer) / 'soun' (awaz). Baghair ffprobe.
function mp4Tracks(buf) {
  const t = new Set()
  let i = 0
  while ((i = buf.indexOf('hdlr', i)) !== -1) {
    const h = buf.toString('latin1', i + 12, i + 16)
    if (h === 'vide' || h === 'soun') t.add(h)
    i += 4
  }
  return t
}

// Check karein fill karein file jo downloaded. type: 'image' | 'video' | 'audio' | 'ghalat'
// Mufeed kyunke kuch hissa situs bhej raha video & audio Separate (DASH), ya Page HTML/JSON nahi hai media.
function inspect(buf) {
  if (imageType(buf)) return { type: 'image', ext: imageType(buf) }
  const s = sniff(buf)
  if (s === 'mp4' || s === 'm4a') {
    const tr = mp4Tracks(buf)
    const v = tr.has('vide')
    const a = tr.has('soun')
    if (!v && !a) return { type: 'invalid' }
    return { type: v ? 'video' : 'audio', hasVideo: v, hasAudio: a, ext: v ? 'mp4' : 'm4a' }
  }
  if (s === 'webm') {
    // CodecID maujood hai mein start File (elemen Tracks). V_* = tasveer, A_* = awaz.
    const head = buf.toString('latin1', 0, Math.min(buf.length, 262144))
    const v = /V_(VP8|VP9|AV1|MPEG4|MS|UNCOMPRESSED)/.test(head)
    const a = /A_(OPUS|VORBIS|AAC|MPEG|FLAC|PCM)/.test(head)
    if (!v && a) return { type: 'audio', hasVideo: false, hasAudio: true, ext: 'webm' }
    return { type: 'video', hasVideo: true, hasAudio: v ? a : true, ext: 'webm' }
  }
  if (s === 'mp3' || s === 'ogg' || s === 'wav') return { type: 'audio', hasAudio: true, ext: s }
  return { type: 'invalid' }
}

// Merge karein video-sirf + audio-sirf ban gaya ek MP4 (baghair encode repeat)
async function mux(videoBuf, audioBuf) {
  // Note: Baghair "-movflags faststart". Option wo likh raha hai repeat tamam File mein end (zaroorat hai Space tmp 2x lipat aur
  // aksar nakaam mein panel / ffmpeg default) -> nateeja: "muxing overhead: namaloom ... Conversion nakaam".
  const build = (vcodec) => ([v, a], o) => ['-i', v, '-i', a, '-map', '0:v:0', '-map', '1:a:0', ...vcodec, '-c:a', 'aac', '-b:a', '128k', '-ac', '2', '-max_muxing_queue_size', '1024', '-shortest', o]
  // Copy karein tasveer (tez) Sirf agar ho chuka H.264. VP9/AV1 mein mein MP4 aksar nahi sakta hai played WhatsApp -> mandatory encode repeat.
  const isH264 = sniff(videoBuf) === 'mp4' && videoBuf.indexOf('avc1') !== -1
  const tries = [
    ...(isH264 ? [['salin gambar', ['-c:v', 'copy'], 240000]] : []),
    ['H.264', ['-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p'], 300000]
  ]
  let last
  for (const [label, vcodec, ms] of tries) {
    try {
      return await ffm.runMulti([videoBuf, audioBuf], 'mp4', build(vcodec), ms)
    } catch (e) {
      last = e
      console.log(`[MEDIAFIX] mux (${label}) nakaam: ${e.message}`)
    }
  }
  throw last
}

module.exports = { sniff, audio, video, hasFfmpeg, inspect, mux, imageType, mp4Tracks }
