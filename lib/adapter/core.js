// cr: Abdul MD
// lib/haimiya.js — layer kompatibilitas ke liye plugin nateeja porting "plugin naya" (gaya handler(m, { sock, ... })).
// Destination: logika & Text OUTPUT plugin asli dipertahankan kya maujoodgi, temporary bot Fixed use karta hai format plugin Abdul MD.
// • wrap(handler, meta) -> object plugin Abdul MD { name, command, category, run, ... }
// • m (serialize) + konteks { sock, text, reply, usedPrefix, misaal, ... } built se ctx bot.js
// • global.fetchApi / postApi / API / getBuffer / addExif / videoToWebp + sock.sendImageAsSticker wagera.
'use strict'

const fs = require('fs')
const os = require('os')
const path = require('path')
const crypto = require('crypto')
const axios = require('axios')
const pino = require('pino')
const baileys = require('@whiskeysockets/baileys')
const config = require("../../config.js")
const owners = require("../owners.js")
const limit = require("../limit.js")
const ffm = require("../ffm.js")
const jstore = require("../jstore.js")
const { userOf, sameUser } = require("../utils.js")

const { normalizeMessageContent, downloadMediaMessage } = baileys
const logger = pino({ level: 'silent' })
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'

// ---------------------------------------------------------------- settings Saved (prefix, regis, wagera)
const st = jstore.open('Abdul MD', {
  regis: false, // mandatory list pehle istemal karein bot
  registered: [], // number jo ho chuka list
  prefix: '', // prefix nateeja .setprefix ('' = istemal karein settings.js)
  multiprefix: true, // false = bot istemal hota hai Baghair prefix (sab shakhs)
  noprefixOwner: false // true = owner ijazat baghair prefix
})
const baseSettingsPrefix = config.prefix
if (st.data.prefix) applyPrefix(st.data.prefix)

function applyPrefix(p) {
  config.prefix = p
  global.prefix = p
  global.__prefix = p
}

// ---------------------------------------------------------------- global default bot asal
function initGlobals() {
  if (global.__haimiyaGlobals) return
  global.__haimiyaGlobals = true
  global.namaBot = config.botName
  global.namaOwner = config.ownerName
  if (!global.packname) global.packname = config.stickerPack
  if (!global.author) global.author = config.stickerAuthor
  if (global.thumbnail === undefined) global.thumbnail = ''
  if (!global.idch) global.idch = (config.newsletter && config.newsletter.jid) || ''
  if (!global.namech) global.namech = (config.newsletter && config.newsletter.name) || ''
  global.APIs = Object.assign(
    {
      kyzz: 'https://api.kyzzz.xyz',
      siputzx: 'https://api.siputzx.my.id',
      azbry: 'https://api.azbry.com',
      deline: 'https://api.deline.web.id'
    },
    global.APIs || {}
  )
  global.apiKeys = Object.assign({ kyzz: '', azbry: '', siputzx: '' }, global.apiKeys || {})

  global.API = apiUrl
  global.fetchApi = fetchApi
  global.postApi = postApi
  global.getBuffer = getBuffer
  global.addExif = addExif
  global.videoToWebp = videoToWebp
}

function errFromResponse(e) {
  const d = e && e.response && e.response.data
  if (d) {
    let t = ''
    try {
      t = Buffer.isBuffer(d) || d instanceof ArrayBuffer ? Buffer.from(d).toString('utf8') : typeof d === 'string' ? d : JSON.stringify(d)
    } catch {}
    try {
      const j = JSON.parse(t)
      const msg = j.message || j.error || j.msg
      if (msg) return new Error(String(msg))
    } catch {}
    if (t && t.length < 300) return new Error(t)
  }
  return e
}

// URL API: apiUrl('kyzz', '/api/x', { a: 1 }, 'apikey')
function apiUrl(name, p, params = {}, keyParam) {
  const base = String((global.APIs && global.APIs[name]) || '').replace(/\/+$/, '')
  if (!base) throw new Error(`API "${name}" abhi nahi Registered mein global.APIs (settings.js).`)
  const key = global.apiKeys && global.apiKeys[name]
  if (name === 'kyzz' && !key) throw new Error('Apikey kyzz abhi fill nahi hua. Owner: fill karein global.apiKeys = { kyzz: "..." } settings.js mein')
  const u = new URL(base + '/' + String(p).replace(/^\/+/, ''))
  for (const [k, v] of Object.entries(params || {})) if (v !== undefined && v !== null) u.searchParams.set(k, String(v))
  if (key) u.searchParams.set(keyParam || 'apikey', key)
  return u.toString()
}

async function fetchApi(name, p, params = {}, opts = {}) {
  const url = apiUrl(name, p, params)
  try {
    const res = await axios.get(url, { timeout: 60000, headers: { 'User-Agent': UA }, ...opts })
    return opts.responseType === 'arraybuffer' ? Buffer.from(res.data) : res.data
  } catch (e) {
    throw errFromResponse(e)
  }
}

async function postApi(name, p, body, opts = {}) {
  const url = apiUrl(name, p, {})
  const headers = { 'User-Agent': UA, ...(body && typeof body.getHeaders === 'function' ? body.getHeaders() : {}), ...(opts.headers || {}) }
  try {
    const res = await axios.post(url, body, { timeout: 90000, maxBodyLength: Infinity, maxContentLength: Infinity, ...opts, headers })
    return opts.responseType === 'arraybuffer' ? Buffer.from(res.data) : res.data
  } catch (e) {
    throw errFromResponse(e)
  }
}

async function getBuffer(url, opts = {}) {
  const res = await axios.get(url, { responseType: 'arraybuffer', timeout: 60000, headers: { 'User-Agent': UA }, ...opts })
  return Buffer.from(res.data)
}

// pengganti node-fetch (supporting Option { timeout })
function fetchCompat(url, opts = {}) {
  const { timeout, ...rest } = opts
  if (timeout && !rest.signal) rest.signal = AbortSignal.timeout(timeout)
  return fetch(url, rest)
}

// pengganti file-type (ESM murni) ke sath Reserve magic-bytes simple
async function fileTypeFromBuffer(buf) {
  try {
    const ft = await import('file-type')
    const r = await ft.fileTypeFromBuffer(buf)
    if (r) return r
  } catch {}
  const b = Buffer.from(buf.subarray ? buf.subarray(0, 16) : buf)
  const is = (...bytes) => bytes.every((x, i) => b[i] === x)
  if (is(0xff, 0xd8, 0xff)) return { ext: 'jpg', mime: 'image/jpeg' }
  if (is(0x89, 0x50, 0x4e, 0x47)) return { ext: 'png', mime: 'image/png' }
  if (is(0x47, 0x49, 0x46)) return { ext: 'gif', mime: 'image/gif' }
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') return { ext: 'webp', mime: 'image/webp' }
  if (b.toString('ascii', 4, 8) === 'ftyp') return { ext: 'mp4', mime: 'video/mp4' }
  if (is(0x49, 0x44, 0x33) || is(0xff, 0xfb)) return { ext: 'mp3', mime: 'audio/mpeg' }
  if (b.toString('ascii', 0, 4) === 'OggS') return { ext: 'ogg', mime: 'audio/ogg' }
  if (b.toString('ascii', 0, 4) === '%PDF') return { ext: 'pdf', mime: 'application/pdf' }
  if (is(0x50, 0x4b, 0x03, 0x04)) return { ext: 'zip', mime: 'application/zip' }
  return undefined
}

// ---------------------------------------------------------------- Sticker: EXIF + Convert video
function vp8Info(type, data) {
  if (type === 'VP8 ' && data.length >= 10) return { w: data.readUInt16LE(6) & 0x3fff, h: data.readUInt16LE(8) & 0x3fff, alpha: false }
  if (type === 'VP8L' && data.length >= 5) {
    const bits = data.readUInt32LE(1)
    return { w: (bits & 0x3fff) + 1, h: ((bits >>> 14) & 0x3fff) + 1, alpha: !!((bits >>> 28) & 1) }
  }
  return null
}
const chunk = (type, data) => Buffer.concat([Buffer.from(type, 'ascii'), (() => { const s = Buffer.alloc(4); s.writeUInt32LE(data.length); return s })(), data, data.length % 2 ? Buffer.alloc(1) : Buffer.alloc(0)])

function stickerExif(meta) {
  const json = Buffer.from(JSON.stringify(meta), 'utf8')
  const head = Buffer.from([0x49, 0x49, 0x2a, 0x00, 0x08, 0x00, 0x00, 0x00, 0x01, 0x00, 0x41, 0x57, 0x07, 0x00])
  const exif = Buffer.concat([head, Buffer.alloc(4), Buffer.from([0x16, 0x00, 0x00, 0x00]), json])
  exif.writeUInt32LE(json.length, 14)
  return exif
}

// Sisipkan EXIF (naam pack + author) ke WEBP baghair mengenkode repeat tasveer (Animation Fixed utuh).
function webpWithExif(webp, meta) {
  if (!Buffer.isBuffer(webp) || webp.length < 20 || webp.toString('ascii', 0, 4) !== 'RIFF' || webp.toString('ascii', 8, 12) !== 'WEBP') throw new Error('File nahi hai WEBP valid.')
  const chunks = []
  let off = 12
  while (off + 8 <= webp.length) {
    const type = webp.toString('ascii', off, off + 4)
    const size = webp.readUInt32LE(off + 4)
    const end = off + 8 + size + (size % 2)
    if (end > webp.length + 1) break
    chunks.push({ type, data: webp.subarray(off + 8, off + 8 + size) })
    off = end
  }
  const kept = chunks.filter((c) => c.type !== 'EXIF')
  let vp8x = kept.find((c) => c.type === 'VP8X')
  if (vp8x) {
    const d = Buffer.from(vp8x.data)
    d[0] |= 0x08
    vp8x = { type: 'VP8X', data: d }
    kept[kept.indexOf(kept.find((c) => c.type === 'VP8X'))] = vp8x
  } else {
    const img = kept.find((c) => c.type === 'VP8 ' || c.type === 'VP8L')
    const info = img && vp8Info(img.type, img.data)
    if (!info) throw new Error('Structure WEBP nahi recognized.')
    const d = Buffer.alloc(10)
    d[0] = 0x08 | (info.alpha ? 0x10 : 0)
    d.writeUIntLE(info.w - 1, 4, 3)
    d.writeUIntLE(info.h - 1, 7, 3)
    kept.unshift({ type: 'VP8X', data: d })
  }
  kept.push({ type: 'EXIF', data: stickerExif(meta) })
  const body = Buffer.concat(kept.map((c) => chunk(c.type, c.data)))
  const header = Buffer.alloc(12)
  header.write('RIFF', 0, 'ascii')
  header.writeUInt32LE(body.length + 4, 4)
  header.write('WEBP', 8, 'ascii')
  return Buffer.concat([header, body])
}

async function addExif(webp, packname, author) {
  return webpWithExif(webp, {
    'sticker-pack-id': crypto.randomBytes(16).toString('hex'),
    'sticker-pack-name': String(packname || ''),
    'sticker-pack-publisher': String(author || ''),
    emojis: ['']
  })
}

// video/gif -> WEBP animasi 512x512 (maks 6 second)
async function videoToWebp(buffer) {
  return ffm.run(
    Buffer.from(buffer),
    'webp',
    (i, o) => [
      '-i', i,
      '-vcodec', 'libwebp',
      '-vf', "scale='min(512,iw)':'min(512,ih)':force_original_aspect_ratio=decrease,fps=15,pad=512:512:-1:-1:color=white@0.0,split[a][b];[a]palettegen=reserve_transparent=on:transparency_color=ffffff[p];[b][p]paletteuse",
      '-loop', '0', '-ss', '0', '-t', '6', '-preset', 'default', '-an', '-vsync', '0', o
    ],
    120000
  )
}

async function toBuffer(src) {
  if (Buffer.isBuffer(src)) return src
  if (src instanceof ArrayBuffer || ArrayBuffer.isView(src)) return Buffer.from(src.buffer ? src.buffer : src)
  if (typeof src === 'string') {
    if (/^https?:\/\//i.test(src)) return getBuffer(src)
    if (/^data:/.test(src)) return Buffer.from(src.split(',')[1] || '', 'base64')
    return fs.promises.readFile(src)
  }
  if (src && src.url) return toBuffer(src.url)
  throw new Error('Source media nahi recognized.')
}

// ---------------------------------------------------------------- izafi par sock (gaya baileys fork bot asal)
function extendSock(sock) {
  if (sock.__haimiya) return sock
  sock.__haimiya = true
  require("./sockfill.js").fill(sock)
  const { Sticker, StickerTypes } = require('wa-sticker-formatter')
  const mk = async (jid, src, quoted, opts = {}) => {
    const buf = await toBuffer(src)
    const sticker = new Sticker(buf, {
      pack: opts.packname || opts.pack || config.stickerPack,
      author: opts.author || config.stickerAuthor,
      type: StickerTypes.FULL,
      quality: opts.quality || 70
    })
    return sock.sendMessage(jid, { sticker: await sticker.toBuffer() }, quoted ? { quoted } : undefined)
  }
  if (!sock.sendImageAsSticker) sock.sendImageAsSticker = mk
  if (!sock.sendVideoAsSticker) sock.sendVideoAsSticker = mk
  if (!sock.downloadAndSaveMediaMessage) {
    sock.downloadAndSaveMediaMessage = async (q, name) => {
      const buf = typeof q.download === 'function' ? await q.download() : null
      if (!buf) throw new Error('Download karne mein nakami hui media.')
      const ft = await fileTypeFromBuffer(buf)
      const file = path.join(os.tmpdir(), `${name || 'dl_' + Date.now() + '_' + crypto.randomBytes(3).toString('hex')}.${ft ? ft.ext : 'bin'}`)
      await fs.promises.writeFile(file, buf)
      return file
    }
  }
  if (!sock.createAIRich) sock.createAIRich = () => aiRich(sock)
  return sock
}

// Button & Card Location: diteruskan ke Sender Abdul MD asli (sock.sendButtons, lib/ztsend.js)
// buttons: { displayText|text, url } | { displayText|text, copy } | { sectionTitle, title, rows:[{title, description, id}] } | { name, buttonParamsJson }
async function sendButtons(sock, jid, data = {}, opts = {}) {
  if (typeof sock.sendButtons !== 'function') throw new Error('Sender Button abhi nahi Installed')
  const content = { ...data }
  if (content.media && !content.image && !content.video && !content.document) {
    const md = content.media
    if (md.image) content.image = md.image
    else if (md.video) content.video = md.video
    else if (md.document) { content.document = md.document; content.mimetype = md.mimetype; content.filename = md.fileName || md.filename }
    delete content.media
  }
  if (content.caption && !content.text) content.text = content.caption
  return sock.sendButtons(jid, content, opts)
}

// Card ke sath header Location + Button (`{ location, text, footer, buttons }`) ke zariye sendButtons Abdul MD
async function sendLocationCard(sock, jid, data = {}, opts = {}) {
  const loc = data.location || {}
  const content = { ...data }
  delete content.location
  content.location = { lat: loc.degreesLatitude || 0, lng: loc.degreesLongitude || 0, name: loc.name || '', address: loc.address || '', jpegThumbnail: loc.jpegThumbnail }
  return sendButtons(sock, jid, content, opts)
}

// Reserve createAIRich (feature sirf fork baileys bot asal): bhejein text + media normal
function aiRich(sock) {
  const parts = []
  const api = {
    addText(t) { parts.push({ t: 'text', v: t }); return api },
    addImage(u) { parts.push({ t: 'image', v: u }); return api },
    addVideo(u) { parts.push({ t: 'video', v: u }); return api },
    async send(jid, o = {}) {
      const text = parts.filter((p) => p.t === 'text').map((p) => p.v).join('\n\n')
      const media = parts.filter((p) => p.t !== 'text')
      if (!media.length) return sock.sendMessage(jid, { text }, o)
      let first = true
      for (const p of media) {
        const content = p.t === 'video' ? { video: { url: p.v } } : { image: { url: p.v } }
        if (first) content.caption = text
        first = false
        await sock.sendMessage(jid, content, o)
      }
    }
  }
  return api
}

// ---------------------------------------------------------------- serialize paigham -> object m
const cleanJid = (j) => (j ? String(j).replace(/:\d+(?=@)/, '') : j)
const rawType = (message) => Object.keys(message || {}).find((k) => k !== 'messageContextInfo' && k !== 'senderKeyDistributionMessage') || ''

function textOf(msgObj, type) {
  if (!msgObj) return ''
  if (typeof msgObj === 'string') return msgObj
  return msgObj.text || msgObj.caption || msgObj.conversation || ''
}

function buildQuoted(sock, msg, from, isGroup) {
  const norm = normalizeMessageContent(msg.message)
  const type = rawType(norm)
  const ci = (norm && norm[type] && norm[type].contextInfo) || undefined
  if (!ci || !ci.quotedMessage) return null
  const rawQ = ci.quotedMessage
  const qNorm = normalizeMessageContent(rawQ) || rawQ
  const qType = rawType(qNorm)
  const qRawType = rawType(rawQ)
  const qMsg = qNorm[qType] || {}
  const participant = ci.participant || (isGroup ? undefined : from)
  const key = { remoteJid: from, fromMe: !!participant && (sameUser(participant, sock.user && sock.user.id) || sameUser(participant, sock.user && sock.user.lid)), id: ci.stanzaId, participant: isGroup ? participant : undefined }
  const text = qNorm.conversation || (qMsg && (qMsg.text || qMsg.caption)) || ''
  const fake = { key, message: rawQ }
  const q = {
    key,
    id: ci.stanzaId,
    chat: from,
    sender: cleanJid(participant),
    message: qNorm,
    mtype: /viewOnce/i.test(qRawType) ? qRawType : qType,
    msg: qMsg,
    text,
    body: text,
    caption: (qMsg && qMsg.caption) || '',
    mimetype: (qMsg && qMsg.mimetype) || '',
    mediaType: qType,
    seconds: (qMsg && qMsg.seconds) || 0,
    contextInfo: (qMsg && qMsg.contextInfo) || {},
    isBaileys: typeof ci.stanzaId === 'string' && ci.stanzaId.startsWith('BAE5') && ci.stanzaId.length === 16,
    pushName: '',
    fakeObj: fake,
    download: () => downloadMediaMessage(fake, 'buffer', {}, { logger, reuploadRequest: sock.updateMediaMessage })
  }
  return q
}

function serialize(sock, msg, base) {
  const { from, sender, isGroup, body, reply } = base
  const norm = normalizeMessageContent(msg.message) || {}
  const mtype = rawType(norm)
  const content = norm[mtype] || {}
  const ci = (content && content.contextInfo) || {}
  const m = {
    key: msg.key,
    id: msg.key.id,
    chat: from,
    sender: cleanJid(sender),
    fromMe: !!msg.key.fromMe,
    isGroup,
    pushName: msg.pushName || '',
    pushname: msg.pushName || '',
    name: msg.pushName || '',
    message: norm,
    mtype,
    msg: content,
    text: body,
    body,
    caption: content.caption || '',
    mimetype: content.mimetype || '',
    seconds: content.seconds || 0,
    mentionedJid: ci.mentionedJid || [],
    mentions: ci.mentionedJid || [],
    isBaileys: typeof msg.key.id === 'string' && msg.key.id.startsWith('BAE5') && msg.key.id.length === 16,
    messageTimestamp: Number((msg.messageTimestamp && msg.messageTimestamp.low) || msg.messageTimestamp || 0),
    fakeObj: msg,
    contextInfo: ci,
    reply: (text, chatId, options = {}) => reply(text, chatId, options),
    react: (emoji) => sock.sendMessage(from, { react: { text: emoji, key: msg.key } }).catch(() => null),
    download: () => downloadMediaMessage(msg, 'buffer', {}, { logger, reuploadRequest: sock.updateMediaMessage })
  }
  m.quoted = buildQuoted(sock, msg, from, isGroup)
  require("./sockfill.js").fillM(m, sock, from)
  return m
}

// ---------------------------------------------------------------- pemeriksaan owner bunyadi (developer / owner Fixed / bot khud)
function isMainOwner(msg, sender, sock) {
  const fixed = owners.fixed()
  if (msg.key && msg.key.fromMe && sock && sock.user && sock.user.id && fixed.includes(userOf(sock.user.id))) return true
  const k = msg.key || {}
  return [sender, k.participantPn, k.senderPn, k.remoteJidAlt, k.participantAlt, k.participant_pn].some((j) => j && fixed.includes(userOf(j)))
}

// ---------------------------------------------------------------- pembungkus plugin
const TAG_CATEGORY = { downloader: 'downloader', maker: 'image', owner: 'owner', tools: 'tools', game: 'game', info: 'info', ai: 'tools', internet: 'tools', convert: 'tools', premium: 'owner' }
const categoryOf = (h) => {
  for (const t of [].concat(h.tags || [])) if (TAG_CATEGORY[t]) return TAG_CATEGORY[t]
  return 'tools'
}

function wrap(handler, meta = {}) {
  initGlobals()
  const cmds = [...new Set([].concat(handler.command, meta.extra || []).map((c) => String(c).toLowerCase()))]
  // nateeja zaroori hai exact jaise plugin asal: lewati layer penataan automatic (fmt/richui) ke liye command ye
  global.uiPlain = [...new Set([...(global.uiPlain || []), ...cmds])]

  return {
    name: meta.name || cmds[0],
    command: cmds,
    category: meta.category || categoryOf(handler),
    desc: meta.desc || (handler.help && handler.help[0] ? `Feature ${handler.help[0]}` : `Command ${cmds[0]}`),
    usage: meta.usage || '',
    owner: !!(handler.owner || handler.mainOwner || handler.rowner),
    premium: !!(meta.premium || handler.premium),
    group: !!handler.group,
    selfReact: true, // plugin setting Reaction khud (⏳/✨/❌) — bot.js nahi menimpa ke sath ⏳/✅
    run: async (ctx) => {
      const { sock, msg, from, sender, isGroup, isOwner } = ctx
      extendSock(sock)
      const quotedOpt = { quoted: msg }
      const usedPrefix = ctx.body && ctx.body.startsWith(ctx.prefix) ? ctx.prefix : ''
      const reply = (text, chatId, options = {}) => sock.sendMessage(chatId || from, { text: typeof text === 'string' ? text : String(text), ...options }, quotedOpt)
      const m = serialize(sock, msg, { from, sender, isGroup, body: ctx.body, reply })
      const qmsg = m.quoted ? m.quoted : m
      const mime = ((qmsg.msg || qmsg).mimetype) || ''
      const example = (t) => `Misaal: ${usedPrefix}${ctx.command} ${t}`
      const mess = { group: config.mess.only.group, owner: config.mess.only.owner, admin: config.mess.only.admin, botAdmin: config.mess.only.badmin }

      // limit: sirf owner/premium freely limit (handler.limit = istemal karein 1 limit)
      if (handler.limit) {
        const lack = limit.lack(sender, 1, isOwner)
        if (lack) return reply(lack)
      }
      if (meta.mainOnly && !isMainOwner(msg, sender, sock)) return reply(config.mess.only.owner)

      const botSet = settingsView(ctx)
      const args = ctx.args
      const params = {
        sock, m, msg, text: ctx.text, args, reply, usedPrefix, prefix: ctx.prefix, command: ctx.command, example, mess, qmsg, mime,
        isOwner, isBan: false, isGroup, botSet, setSetting: (k, v) => setSetting(ctx, k, v), setNoPrefix, botNumber: userOf(sock.user && sock.user.id),
        getGroup: async (jid) => groupView(jid), updateData: async (_t, jid, field, val) => updateGroup(jid, field, val),
        getMutedGroups: async () => require("../groups.js").listGroups().filter(([, g]) => g.muted).map(([id]) => ({ id })),
        getAllBypassGroups: async () => require("./owner.js").listBypass().map((id) => ({ id })),
        db: stickerDb, owners: extraOwners(), premium: require("./owner.js").listPrem().map((x) => `${x}@s.whatsapp.net`),
        groupMetadata: ctx.groupMetadata, isAdmin: ctx.isAdmin, isBotAdmin: ctx.isBotAdmin,
        // istemal hota hai menu Abdul MD (menu / setmenu)
        isPremium: !!ctx.isPremium, isJadiBot: false,
        getMenuData: () => menuData(ctx.plugins), getPluginStats: () => pluginStats(ctx.plugins),
        getMenuConfig, setMenuConfig,
        // mode RICH: .menu show ke taur par Card interaktif (lib/richmenu.js); mode TEXT / nakaam -> false, menu Abdul MD normal
        richMenu: (sub) => require("../richmenu.js").send(ctx, sub)
      }
      params.db = Object.assign({}, stickerDb, { getLimitInfo: (jid) => limitInfo(jid), getMenuConfig, setMenuConfig, getPollCommands: () => pollStore, saveDatabase: () => {} })
      m.senderInfo = { jid: sender, lid: /@lid$/.test(sender || '') ? sender : '' }
      await handler(m, params)
      if (handler.limit) limit.spend(sender, 1, isOwner)
    }
  }
}

// ---------------------------------------------------------------- data ke liye menu Abdul MD
const menuStore = jstore.open('ztmenu', { type: 'buttons list' }) // Type menu default: Photo + Button list (badlein ke zariye .setmenu 1-7)
const getMenuConfig = () => menuStore.data
const setMenuConfig = (d) => { const nd = d && typeof d === 'object' ? d : { type: 'buttons list' }; for (const k of Object.keys(menuStore.data)) delete menuStore.data[k]; Object.assign(menuStore.data, nd); menuStore.save(); return menuStore.data }
const pollStore = {}
const limitInfo = (jid) => {
  const u = require("../db.js").getUser(jid)
  return { limit: u.limit, max: Number(global.limit) || Math.max(u.limit, 10), resetIn: 0 }
}
// category -> [{ cmd, aliases }] se plugin jo termuat (format getMenuData Abdul MD)
function menuData(plugins = []) {
  const cats = require("../categories.js")
  const grouped = {}
  const seenPerCat = {}
  for (const p of plugins) {
    const cmds = [].concat(p.command || []).map((c) => String(c || '').trim().toLowerCase()).filter(Boolean)
    if (!cmds.length) continue
    const cat = cats.canon(p.category)
    if (!grouped[cat]) { grouped[cat] = []; seenPerCat[cat] = new Set() }
    const main = cmds[0]
    if (seenPerCat[cat].has(main)) continue
    seenPerCat[cat].add(main)
    grouped[cat].push({ cmd: main, aliases: cmds.slice(1) })
  }
  const out = {}
  for (const cat of cats.sortCats(Object.keys(grouped))) {
    out[cat] = grouped[cat].sort((a, b) => a.cmd.localeCompare(b.cmd))
  }
  return out
}
function pluginStats(plugins = []) {
  const cats = require("../categories.js")
  const md = menuData(plugins)
  const data = cats.sortCats(Object.keys(md)).map((category) => ({ category, count: md[category].length }))
  return { totalCategory: data.length, totalFiles: data.reduce((n, d) => n + d.count, 0), data }
}

// ---------------------------------------------------------------- settings bot (mode, prefix, regis)
function settingsView(ctx) {
  return {
    get public() { return ctx.settings.mode !== 'self' },
    get prefix() { return config.prefix },
    get multiprefix() { return st.data.multiprefix !== false },
    get regis() { return !!st.data.regis },
    get noprefix() { return !!st.data.noprefixOwner }
  }
}

function setSetting(ctx, key, value) {
  if (key === 'public') {
    ctx.settings.mode = value ? 'public' : 'self'
    ctx.saveSettings()
    return value
  }
  if (key === 'prefix') {
    const p = String(value || baseSettingsPrefix)
    st.data.prefix = p === baseSettingsPrefix ? '' : p
    applyPrefix(p)
    st.save()
    return p
  }
  if (key === 'multiprefix') { st.data.multiprefix = !!value; st.save(); return !!value }
  if (key === 'regis') { st.data.regis = !!value; st.save(); return !!value }
  return value
}
function setNoPrefix(on) { st.data.noprefixOwner = !!on; st.save(); return !!on }

// lamba prefix jo istemal hota hai par paigham (−1 = nahi hai command). Supporting mode baghair prefix.
function prefixLen(body, isOwner, isCommand) {
  if (body.startsWith(config.prefix)) return config.prefix.length
  const word = (body.trim().split(/\s+/)[0] || '').toLowerCase()
  if (!word || !isCommand(word)) return -1
  if (st.data.multiprefix === false) return 0
  if (st.data.noprefixOwner && isOwner) return 0
  return -1
}

// Gate pendaftaran (on sirf agar owner menyalakan .regis on)
const regNum = (jid) => userOf(jid)
const isRegistered = (jid) => st.data.registered.includes(regNum(jid))
function register(jid) {
  const n = regNum(jid)
  if (st.data.registered.includes(n)) return false
  st.data.registered.push(n)
  st.save()
  return true
}
function unregister(jid) {
  const i = st.data.registered.indexOf(regNum(jid))
  if (i === -1) return false
  st.data.registered.splice(i, 1)
  st.save()
  return true
}
const regisBlock = (jid, isOwner, command) => !!st.data.regis && !isOwner && !isRegistered(jid) && !['daftar', 'register', 'reg', 'verify'].includes(command)

// ---------------------------------------------------------------- Display data group gaya bot asal (mute / gcbypass)
const groupView = (jid) => ({ mute: require("../groups.js").getGroup(jid).muted ? 1 : 0, gcbypass: require("./owner.js").isBypass(jid) ? 1 : 0 })
function updateGroup(jid, field, val) {
  if (field === 'mute') require("../groups.js").setGroup(jid, { muted: !!val })
  else if (field === 'gcbypass') require("./owner.js").setBypass(jid, !!val)
}

// ---------------------------------------------------------------- data pendukung plugin
const extraOwners = () => (owners.store.data.ids || []).map((n) => `${n}@s.whatsapp.net`)
const stickerStore = jstore.open('stickerpack', { sticker: {} })
const stickerDb = { raw: () => stickerStore.data, saveDatabase: () => stickerStore.save() }

module.exports = {
  UA, wrap, serialize, extendSock, initGlobals, isMainOwner,
  fetch: fetchCompat, fileTypeFromBuffer,
  fetchApi, postApi, apiUrl, getBuffer, addExif, videoToWebp, webpWithExif, toBuffer, sendButtons, sendLocationCard,
  prefixLen, regisBlock, isRegistered, register, unregister, setNoPrefix, store: st, applyPrefix, extraOwners
}
