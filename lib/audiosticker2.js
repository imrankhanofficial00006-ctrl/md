// cr: Abdul MD
// lib/audiosticker2.js — inti Audio Sticker V2 (istemal hota hai plugins/sticker/audiosticker2.js aur plugins/channel/audiosticker2ch.js)
//
// Dua Method istemal karein:
// 1) VIDEO : reply / bhejein video + command -> Sticker Animation bersuara (audio asli video)
// 2) 2 STEP : reply AUDIO + command (save hota hai 10 minute) -> reply Tasveer/STICKER + command -> Sticker (chup) + audio abhi thori der pehle
//
// Option (ijazat dicampur): [second 1-50] -full (default, utuh + transparan) | -square (crop Box) | -circle (round) -avatar
//
// Kompresi video: fps DIJAGA (FPS_TARGET). Jo dikorbankan duluan quality phir resolusi; fps naya down thora mein end.
// Audio dikompres chota (Opus mono 32k) — audio bheja gaya Separate, toh Nahi memengaruhi limit 500 KB WebP.
// Agar video baghair awaz / structure protobuf library nahi cocok / bhejein nakaam -> automatic toh Sticker normal.
'use strict'

const path = require('path')
const os = require('os')
const fs = require('fs/promises')
const { randomBytes } = require('crypto')
const { execFile } = require('child_process')
const { promisify } = require('util')

const run = promisify(execFile)
const baileys = () => require('@whiskeysockets/baileys')
const stamp = (...a) => require('./stickerkit').stamp(...a)

const STICKER_WM = 'kurezaproject'
const MAX_VIDEO = 25 * 1024 * 1024
const MAX_STICKER = 500 * 1024
const MAX_SEC = 50
const DEFAULT_SEC = 50
const MAX_INPUT_SEC = 5 * 60
const RAW_LIMIT = 150 * 1024 * 1024
const AUDIO_TTL = 10 * 60 * 1000
const AUDIO_LIMIT = 20 * 1024 * 1024

// [Side px, fps, quality] — fps dijaga mein FPS_TARGET; down thora-thora sirf agar terpaksa
const FPS_TARGET = 15
const LADDER = [
  [384, FPS_TARGET, 38], [384, FPS_TARGET, 28], [320, FPS_TARGET, 24], [320, FPS_TARGET, 18],
  [256, FPS_TARGET, 15], [256, FPS_TARGET, 11], [224, FPS_TARGET, 8], [192, FPS_TARGET, 6],
  [224, 13, 8], [192, 12, 6], [192, 10, 5], [160, 10, 4], [160, 8, 3]
]
// tasveer chup: 512 px, quality diturunkan agar > 500 KB
const IMG_LADDER = [[512, 80], [512, 60], [448, 45], [384, 35]]

const busy = new Set()
const savedAudio = new Map() // sender -> { buf, at }

// ---------- util ----------
const unwrap = (m) => {
  let x = m || {}
  for (let i = 0; i < 5; i++) {
    const n = x.ephemeralMessage?.message || x.viewOnceMessage?.message || x.viewOnceMessageV2?.message || x.viewOnceMessageV2Extension?.message || x.documentWithCaptionMessage?.message
    if (!n) break
    x = n
  }
  return x
}

// kind: video | audio | image | sticker
function kindOf(m) {
  const msg = unwrap(m)
  if (msg.videoMessage) return { holder: msg, kind: 'video', gif: !!msg.videoMessage.gifPlayback }
  if (msg.audioMessage) return { holder: msg, kind: 'audio', gif: false }
  if (msg.imageMessage) return { holder: msg, kind: 'image', gif: false }
  if (msg.stickerMessage) return { holder: msg, kind: 'sticker', gif: false }
  const mime = msg.documentMessage?.mimetype || ''
  if (/^video\//.test(mime)) return { holder: msg, kind: 'video', gif: false }
  if (/^audio\//.test(mime)) return { holder: msg, kind: 'audio', gif: false }
  if (/^image\//.test(mime)) return { holder: msg, kind: 'image', gif: false }
  return null
}

function findMedia({ msg, from }) {
  const own = unwrap(msg.message)
  const direct = kindOf(own)
  if (direct) return { target: { key: msg.key, message: direct.holder }, kind: direct.kind, gif: direct.gif }
  const ci = own[baileys().getContentType(own)]?.contextInfo
  if (!ci?.quotedMessage) return null
  const q = kindOf(ci.quotedMessage)
  if (!q) return null
  return { target: { key: { remoteJid: from, id: ci.stanzaId, participant: ci.participant, fromMe: false }, message: q.holder }, kind: q.kind, gif: q.gif }
}

// "-circle 20" -> { sec, shape, avatar }
function parseOpts(text) {
  const t = String(text || '')
  const flags = new Set((t.match(/(?:^|\s)-([a-z]+)/gi) || []).map((x) => x.trim().slice(1).toLowerCase()))
  const rest = t.replace(/(?:^|\s)-[a-z]+/gi, ' ').replace(/https?:\/\/\S+/g, ' ')
  const n = parseInt((rest.match(/\b(\d{1,3})\b/) || [])[1], 10)
  const shape = flags.has('circle') ? 'circle' : (flags.has('square') || flags.has('crop')) ? 'square' : 'full'
  return { sec: Number.isFinite(n) ? Math.min(MAX_SEC, Math.max(1, n)) : DEFAULT_SEC, shape, avatar: flags.has('avatar') }
}

const tail = (e) => String(e?.stderr || e?.message || e).split('\n').filter(Boolean).slice(-2).join(' | ').slice(0, 200)

async function ffmpeg(args) {
  try {
    return await run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { timeout: 120000, maxBuffer: 10 * 1024 * 1024 })
  } catch (e) {
    if (e.code === 'ENOENT') throw new Error('ffmpeg nahi Installed server par.')
    throw new Error('ffmpeg nakaam: ' + tail(e))
  }
}

async function probeDuration(input) {
  const { stdout } = await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', input], { timeout: 30000 })
    .catch((e) => { if (e.code === 'ENOENT') throw new Error('ffprobe nahi Installed server par.'); throw e })
  const d = parseFloat(String(stdout).trim())
  return Number.isFinite(d) ? d : 0
}

async function probeFps(input) {
  try {
    const { stdout } = await run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', input], { timeout: 30000 })
    const [n, d] = String(stdout).trim().split('/').map(Number)
    const f = d ? n / d : n
    return Number.isFinite(f) && f > 0 ? f : 0
  } catch { return 0 }
}

async function compressVideo(input, output) {
  const tries = [['640', '30', '96k'], ['480', '34', '64k'], ['360', '38', '48k']]
  let size = 0
  for (const [w, crf, ab] of tries) {
    await fs.rm(output, { force: true })
    await ffmpeg(['-i', input, '-t', String(MAX_INPUT_SEC), '-vf', `scale='min(${w},iw)':-2`,
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', crf, '-c:a', 'aac', '-b:a', ab, '-movflags', '+faststart', output])
    size = (await fs.stat(output)).size
    if (size <= MAX_VIDEO) return size
  }
  throw new Error(`Video abhi bhi ${(size / 1024 / 1024).toFixed(1)} MB baad dikompres (Max 25 MB). Istemal karein video jo zyada chota.`)
}

// ---------- filter Shape ----------
const CIRCLE = ",geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='if(lte(hypot(X-W/2,Y-H/2),W/2),alpha(X,Y),0)'"
function shapeFilter(px, shape) {
  if (shape === 'full') return `scale=${px}:${px}:force_original_aspect_ratio=decrease:flags=lanczos,format=rgba,pad=${px}:${px}:(ow-iw)/2:(oh-ih)/2:color=#00000000`
  const sq = `scale=${px}:${px}:force_original_aspect_ratio=increase:flags=lanczos,crop=${px}:${px},format=rgba`
  return shape === 'circle' ? sq + CIRCLE : sq
}

// video -> WebP Animation ≤ 500 KB (fps dijaga)
async function videoToWebp(input, output, sec, srcFps, shape) {
  let last = 0
  for (const [px, ladderFps, q] of LADDER) {
    const fps = srcFps ? Math.max(1, Math.min(ladderFps, Math.round(srcFps))) : ladderFps
    await fs.rm(output, { force: true })
    await ffmpeg(['-i', input, '-t', String(sec), '-an', '-vf', `fps=${fps},${shapeFilter(px, shape)}`,
      '-c:v', 'libwebp', '-lossless', '0', '-quality', String(q), '-compression_level', '6', '-loop', '0', '-preset', 'default', output])
    last = (await fs.stat(output)).size
    if (last > 0 && last <= MAX_STICKER) return output
  }
  throw new Error(`Nateeja Sticker ${(last / 1024).toFixed(0)} KB abhi bhi upar 500 KB agarche quality & fps ho chuka diturunkan. Koshish karein Duration zyada chota, mis. *.as2 20*.`)
}

// tasveer -> WebP chup (ke zariye ffmpeg, nahi zaroorat hai sharp)
async function imageToWebp(input, output, shape) {
  let last = 0
  for (const [px, q] of IMG_LADDER) {
    await fs.rm(output, { force: true })
    await ffmpeg(['-i', input, '-frames:v', '1', '-vf', shapeFilter(px, shape), '-c:v', 'libwebp', '-lossless', '0', '-quality', String(q), '-compression_level', '6', output])
    last = (await fs.stat(output)).size
    if (last > 0 && last <= MAX_STICKER) return output
  }
  throw new Error('Nateeja Sticker tasveer abhi bhi upar 500 KB.')
}

// audio -> OGG/Opus mono 32k, cut sepanjang Sticker. null = nahi maujood hai audio
async function toOpus(input, output, sec) {
  try {
    await ffmpeg(['-i', input, '-map', '0:a:0', '-t', String(sec), '-vn', '-ac', '1', '-ar', '48000', '-c:a', 'libopus', '-b:a', '32k', '-vbr', 'on', '-application', 'voip', output])
  } catch (e) {
    if (/ffmpeg tidak terpasang/.test(e.message)) throw e
    return null
  }
  const buf = await fs.readFile(output).catch(() => null)
  return buf && buf.length > 0 ? buf : null
}

// ---------- bhejein audio sticker ----------
const patched = new WeakSet()
function patchEncoders(Message) {
  const rules = [
    [Message, 'audioStickerMessage', 1074, Message.FutureProofMessage],
    [Message.StickerMessage, 'audioMessage', 210, Message.AudioMessage]
  ]
  for (const [Type, field, tag, Target] of rules) {
    if (!Type?.encode || !Target?.encode) throw new Error(`encoder ${field} nahi Available`)
    if (patched.has(Type)) continue
    const orig = Type.encode
    Type.encode = function (message, writer) {
      if (!message?.[field]) return orig.call(this, message, writer)
      return Target.encode(message[field], orig.call(this, message, writer).uint32(tag).fork()).ldelim()
    }
    patched.add(Type)
  }
}

async function sendAudioSticker(sock, jid, webp, opus, { avatar } = {}) {
  if (typeof sock.waUploadToServer !== 'function') throw new Error('waUploadToServer nahi Available')
  const isNewsletter = jid.endsWith('@newsletter')
  const opt = { upload: sock.waUploadToServer, logger: sock.logger, jid, isNewsletter }
  const st = await baileys().prepareWAMessageMedia({ sticker: webp, mimetype: 'image/webp' }, opt)
  const au = await baileys().prepareWAMessageMedia({ audio: opus, mimetype: 'audio/ogg; codecs=opus', ptt: true }, opt)
  if (!st?.stickerMessage || !au?.audioMessage) throw new Error('nakaam menyiapkan media')
  au.audioMessage.ptt = true
  if (avatar) st.stickerMessage.isAvatar = true
  const Message = st.constructor
  if (!Message?.FutureProofMessage || !Message?.StickerMessage || !Message?.AudioMessage) throw new Error('structure protobuf nahi kompatibel')
  patchEncoders(Message)
  st.stickerMessage.audioMessage = au.audioMessage
  await sock.relayMessage(jid, {
    __proto__: st,
    audioStickerMessage: { message: st },
    messageContextInfo: { messageSecret: randomBytes(32) }
  }, {})
}

// ---------- audio Saved (mode 2 step) ----------
function getSaved(sender) {
  const a = savedAudio.get(sender)
  if (!a) return null
  if (Date.now() - a.at > AUDIO_TTL) { savedAudio.delete(sender); return null }
  return a
}

// ---------- eksekusi ----------
// jid : Destination bhejein (chat ya @newsletter)
// label : naam Destination ke liye paigham nateeja (opsional)
async function execute({ sock, msg, from, sender, prefix, command, text, reply, react, jid, label }) {
  const target = jid || from
  const toChannel = target.endsWith('@newsletter')
  const opts = parseOpts(text)
  const found = findMedia({ msg, from })
  if (!found) {
    return reply([
      `*Audio Sticker V2*`,
      `• Video: reply / bhejein video + *${prefix}${command}* [second 1-50]`,
      `• Audio + tasveer: reply *audio* + *${prefix}${command}* (save hota hai 10 minute), phir reply *tasveer/Sticker* + *${prefix}${command}*`,
      `Option: *-full* (default) *-square* *-circle* *-avatar*`
    ].join('\n'))
  }
  if (busy.has(sender)) return reply('Abhi bhi processing pehle wala, thora intezar karein ya.')
  busy.add(sender)
  let dir
  try {
    await react('⏳')
    let media
    try {
      media = await baileys().downloadMediaMessage(found.target, 'buffer', {}, { reuploadRequest: sock.updateMediaMessage, logger: sock.logger })
    } catch {
      throw new Error('Download karne mein nakami hui media (shayad ho chuka Expired). Bhejein repeat.')
    }
    if (!media?.length) throw new Error('Media khali.')

    // --- step 1 mode 2 step: save karein audio ---
    if (found.kind === 'audio') {
      if (media.length > AUDIO_LIMIT) throw new Error('Audio bohot bada hai (Max 20 MB).')
      savedAudio.set(sender, { buf: media, at: Date.now() })
      await react('🎵')
      return reply(`✅ Audio save hota hai (10 minute).\nAbhi reply *tasveer/Sticker* ke sath *${prefix}${command}*.`)
    }
    if (media.length > RAW_LIMIT) throw new Error('Size media bohot bada hai (Max 150 MB pehle kompres).')

    dir = await fs.mkdtemp(path.join(os.tmpdir(), 'audiosticker2-'))
    const webpPath = path.join(dir, 'sticker.webp')
    let webp, opus = null, note = ''

    if (found.kind === 'video') {
      const input = path.join(dir, 'input.mp4')
      await fs.writeFile(input, media)
      let src = input
      const dur = await probeDuration(input).catch(() => 0)
      if (dur > MAX_INPUT_SEC || media.length > MAX_VIDEO) {
        const comp = path.join(dir, 'compressed.mp4')
        await compressVideo(input, comp)
        src = comp
      }
      await videoToWebp(src, webpPath, opts.sec, await probeFps(src), opts.shape)
      webp = await stamp(await fs.readFile(webpPath), STICKER_WM, STICKER_WM)
      opus = found.gif ? null : await toOpus(src, path.join(dir, 'audio.ogg'), opts.sec)
      if (!opus) note = found.gif ? 'GIF ke paas nahi hai Voice' : 'video ke paas nahi hai audio'
    } else {
      // tasveer / Sticker + audio Saved
      const saved = getSaved(sender)
      if (!saved) throw new Error(`Abhi nahi maujood hai audio Saved. Reply *audio/awaz note* pehle ke sath *${prefix}${command}*, phir repeat karein mein tasveer/Sticker.`)
      const isWebp = media.length > 12 && media.toString('ascii', 0, 4) === 'RIFF' && media.toString('ascii', 8, 12) === 'WEBP'
      if (found.kind === 'sticker' && isWebp && opts.shape === 'full') {
        webp = await stamp(media, STICKER_WM, STICKER_WM) // Sticker ho chuka WebP, istemal karein kya maujoodgi
      } else {
        const input = path.join(dir, isWebp ? 'input.webp' : 'input.img')
        await fs.writeFile(input, media)
        await imageToWebp(input, webpPath, opts.shape)
        webp = await stamp(await fs.readFile(webpPath), STICKER_WM, STICKER_WM)
      }
      const ain = path.join(dir, 'saved_audio')
      await fs.writeFile(ain, saved.buf)
      opus = await toOpus(ain, path.join(dir, 'audio.ogg'), opts.sec)
      if (!opus) throw new Error('Audio Saved nahi sakta hai read kiya gaya. Save karein repeat audionya.')
    }

    if (opus) {
      try {
        await sendAudioSticker(sock, target, webp, opus, { avatar: opts.avatar })
        if (found.kind !== 'video') savedAudio.delete(sender)
        await react('✅')
        return toChannel ? reply(`✅ Audio sticker Sent ke Channel${label ? ` *${label}*` : ''}.`) : undefined
      } catch (e) {
        console.error('[AUDIOSTICKER2] bhejein audio sticker nakaam:', e.message)
        note = 'audio sticker nahi supported library ye'
      }
    }
    // Reserve: Sticker normal
    await sock.sendMessage(target, { sticker: webp }, toChannel ? {} : { quoted: msg })
    await react('✅')
    if (note) await reply(`Note: ${note}, toh bheja gaya ke taur par Sticker normal${toChannel ? ' ke Channel' : ''}.`)
  } catch (e) {
    console.error('[AUDIOSTICKER2]', e)
    await react('❌')
    return reply(`Nakaam bana raha audio sticker.\n${e.message}`)
  } finally {
    busy.delete(sender)
    if (dir) fs.rm(dir, { recursive: true, force: true }).catch(() => {})
  }
}

module.exports = { execute, parseOpts, shapeFilter, LADDER, IMG_LADDER, FPS_TARGET }
