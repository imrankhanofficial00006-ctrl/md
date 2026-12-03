// cr: Abdul MD
// lib/viewonce.js — View-Once Capture & Private Upload to (You) Personal Chat
'use strict'

const baileys = require('@whiskeysockets/baileys')
const { downloadContentFromMessage, normalizeMessageContent } = baileys
const { createStore } = require('./store')
const silentLogger = require('pino')({ level: 'silent' })

const MAX_ITEMS = 80
const MAX_BYTES = 45 * 1024 * 1024 // per file
const MAX_TOTAL = 180 * 1024 * 1024 // total memory cache
const TTL = 6 * 60 * 60 * 1000
const KINDS = ['imageMessage', 'videoMessage', 'audioMessage']
const cache = new Map() // id -> { buf, kind, mime, caption, ptt, seconds, at, size }
const inflight = new Map() // id -> Promise
let total = 0

const bare = (j) => String(j || '').split('@')[0].split(':')[0]

// Unwrap ANY nesting of ephemeralMessage / viewOnceMessage / viewOnceMessageV2 / viewOnceMessageV2Extension
const unwrapVO = (message) => {
  if (!message) return null
  let m = message
  let hadVoWrap = false
  for (let i = 0; i < 8 && m; i++) {
    const voInner = m.viewOnceMessage?.message || m.viewOnceMessageV2?.message || m.viewOnceMessageV2Extension?.message
    if (voInner) {
      hadVoWrap = true
      m = voInner
      continue
    }
    const otherInner = m.ephemeralMessage?.message || m.documentWithCaptionMessage?.message || m.editedMessage?.message
    if (otherInner) {
      m = otherInner
      continue
    }
    break
  }
  for (const k of KINDS) {
    const node = m?.[k]
    if (node) {
      return {
        kind: k,
        node,
        flagged: !!(hadVoWrap || node.viewOnce)
      }
    }
  }
  return null
}

const evict = () => {
  const now = Date.now()
  for (const [id, v] of cache) {
    if (now - v.at > TTL) {
      total -= v.size
      cache.delete(id)
    }
  }
  while ((cache.size > MAX_ITEMS || total > MAX_TOTAL) && cache.size) {
    const id = cache.keys().next().value
    total -= cache.get(id).size
    cache.delete(id)
  }
}

async function downloadNode(kind, node) {
  const type = kind.replace('Message', '')
  const stream = await downloadContentFromMessage(node, type)
  const chunks = []
  let size = 0
  for await (const c of stream) {
    size += c.length
    if (size > MAX_BYTES) throw new Error('File bohat bari hai')
    chunks.push(c)
  }
  const buf = Buffer.concat(chunks)
  if (!buf.length) throw new Error('Media khali hai')
  return buf
}

const storeItem = (id, kind, node, buf) => {
  if (cache.has(id)) {
    total -= cache.get(id).size
    cache.delete(id)
  }
  cache.set(id, {
    buf,
    kind,
    mime: node.mimetype,
    caption: node.caption || '',
    ptt: !!node.ptt,
    seconds: node.seconds,
    at: Date.now(),
    size: buf.length
  })
  total += buf.length
  evict()
}

// Called on every incoming message in bot.js — caches View-Once media immediately before WA expires it
function capture(sock, msg) {
  try {
    const id = msg?.key?.id
    if (!id || cache.has(id) || inflight.has(id)) return inflight.get(id) || null
    const vo = unwrapVO(msg.message)
    if (!vo || !vo.flagged) return null
    const p = downloadNode(vo.kind, vo.node)
      .then((buf) => {
        storeItem(id, vo.kind, vo.node, buf)
        return cache.get(id)
      })
      .catch(async () => {
        try {
          const buf = await baileys.downloadMediaMessage(
            { key: msg.key, message: { [vo.kind]: vo.node } },
            'buffer',
            {},
            { logger: silentLogger, reuploadRequest: (m) => sock.updateMediaMessage(m) }
          )
          if (Buffer.isBuffer(buf) && buf.length) {
            storeItem(id, vo.kind, vo.node, buf)
            return cache.get(id)
          }
        } catch {}
        return null
      })
      .finally(() => inflight.delete(id))
    inflight.set(id, p)
    return p
  } catch {
    return null
  }
}

// Get cached View-Once by message ID (awaits in-flight download if still running)
async function getCached(id) {
  if (!id) return null
  if (inflight.has(id)) {
    try { await inflight.get(id) } catch {}
  }
  return cache.get(id) || null
}

// Find View-Once from a quoted message (for plugins that call vo.find(msg))
async function find(msg) {
  if (typeof msg === 'string') return getCached(msg)
  const ctx = msg?.message?.extendedTextMessage?.contextInfo ||
    Object.values(msg?.message || {}).map((v) => v?.contextInfo).find(Boolean) ||
    normalizeMessageContent(msg?.message)?.extendedTextMessage?.contextInfo
  const id = ctx?.stanzaId
  const q = ctx?.quotedMessage
  if (id) {
    const c = await getCached(id)
    if (c) return c
  }
  if (!q) return null
  const vo = unwrapVO(q)
  if (!vo) return null
  try {
    const buf = await downloadNode(vo.kind, vo.node)
    if (id) storeItem(id, vo.kind, vo.node, buf)
    return { buf, kind: vo.kind, mime: vo.node.mimetype, caption: vo.node.caption || '', ptt: !!vo.node.ptt }
  } catch {
    return null
  }
}

// ================= MESSAGE STORE =================
const MESSAGE_STORE_LIMIT = 1500
const messageStore = new Map() // id -> { message, jids:Set }

const jidAliases = (list) => {
  const set = new Set()
  for (const j of list || []) {
    if (!j) continue
    const s = String(j)
    set.add(s)
    set.add(bare(s))
  }
  return set
}

function rememberWAMessage(message) {
  const id = message?.key?.id
  if (!id || !message.message) return
  messageStore.delete(id)
  messageStore.set(id, { message: message.message, jids: jidAliases([message.key.remoteJid, message.key.remoteJidAlt]) })
  while (messageStore.size > MESSAGE_STORE_LIMIT) messageStore.delete(messageStore.keys().next().value)
}

function getStoredWAMessage(key) {
  const id = key?.id
  const entry = id ? messageStore.get(id) : null
  if (!entry) return undefined
  const requested = jidAliases([key.remoteJid, key.remoteJidAlt])
  if (requested.size && entry.jids.size && ![...requested].some((j) => entry.jids.has(j))) return undefined
  messageStore.delete(id)
  messageStore.set(id, entry)
  return entry.message
}

// ================= COMMAND NAME (.setvvcmd) =================
const vvStore = createStore('vvcmd', { name: 'vv' })
const BUILTIN = ['vv', 'vo', 'viewonce', 'rvo', 'readviewonce', 'openvo', 'bukavo', 'liatvo']
const vvName = () => String(vvStore.data.name || 'vv').toLowerCase()
function setVvName(name) { vvStore.data.name = name; vvStore.save() }

// ================= TARGET: (YOU) PERSONAL CHAT =================
// Always returns the connected WhatsApp account's own "(You) / Message yourself" JID!
function selfPersonalJid(sock, config) {
  const me = bare(sock?.user?.id).replace(/\D/g, '')
  if (me) return `${me}@s.whatsapp.net`
  const num = String(config?.ownerNumber || global.ownernumber || require('../config.js').OWNER_NUMBER).replace(/\D/g, '')
  return num ? `${num}@s.whatsapp.net` : null
}

const unwrapFull = (message) => {
  let cur = message
  let viewOnce = false
  for (let i = 0; i < 8 && cur; i++) {
    const v = cur.viewOnceMessage || cur.viewOnceMessageV2 || cur.viewOnceMessageV2Extension
    if (v?.message) { viewOnce = true; cur = v.message; continue }
    const wrap = cur.ephemeralMessage || cur.documentWithCaptionMessage || cur.editedMessage
    if (wrap?.message) { cur = wrap.message; continue }
    break
  }
  const type = cur?.imageMessage ? 'image' : cur?.videoMessage ? 'video' : cur?.audioMessage ? 'audio' : null
  return { cur, type, media: type ? cur[`${type}Message`] : null, viewOnce }
}

// ================= .vv COMMAND — ALWAYS UPLOADS TO (YOU) PERSONAL CHAT =================
async function runVV({ sock, msg, config, cmdName }) {
  const chat = msg.key.remoteJid
  const selfJid = selfPersonalJid(sock, config) || chat
  const sameChat = bare(selfJid) === bare(chat) && !String(chat).endsWith('@g.us')
  const rawSend = sock.__rawSend || sock.sendMessage.bind(sock)
  const sendOpts = sameChat ? { quoted: msg } : {}
  const tell = (text) => rawSend(selfJid, { text }, sendOpts).catch(() => {})
  const notes = []

  try {
    const own = normalizeMessageContent(msg.message) || msg.message || {}
    const ctx = Object.values(own).find((v) => v && typeof v === 'object' && v.contextInfo?.stanzaId)?.contextInfo
    if (!ctx?.stanzaId) {
      await tell(`ℹ️ *.${cmdName}* — Kisi View-Once message par reply kar ke *.${cmdName}* likhein, media seedha aap ke *(You)* personal chat mein upload ho jayegi.`)
      return
    }

    const key = {
      remoteJid: chat,
      id: ctx.stanzaId,
      ...(ctx.participant ? { participant: ctx.participant } : {}),
      ...(msg.key.remoteJidAlt ? { remoteJidAlt: msg.key.remoteJidAlt } : {})
    }
    const sources = [['stored', getStoredWAMessage(key)], ['quoted', ctx.quotedMessage]].filter(([, m]) => m)
    if (!sources.length) notes.push('Message cache mein nahi mila (shayad bot offline tha).')

    let buffer = null
    let found = null

    // 1) Instant early cache captured when View-Once arrived
    const early = await getCached(ctx.stanzaId)
    if (early?.buf?.length) {
      const t = early.kind.replace('Message', '')
      buffer = early.buf
      found = { type: t, media: { caption: early.caption, mimetype: early.mime, ptt: early.ptt } }
      notes.push('early cache: ok')
    }

    // 2) Fallback download from stored/quoted sources
    for (const [label, source] of found ? [] : sources) {
      const u = unwrapFull(source)
      if (!u.type) { notes.push(`${label}: koi photo/video/audio nahi mili`); continue }
      try {
        buffer = await baileys.downloadMediaMessage({ key, message: u.cur }, 'buffer', {}, {
          logger: silentLogger,
          reuploadRequest: (m) => sock.updateMediaMessage(m)
        })
      } catch (e1) {
        notes.push(`${label} download fail: ${e1?.message || e1}`)
        try {
          const stream = await downloadContentFromMessage(u.media, u.type)
          const chunks = []
          for await (const c of stream) chunks.push(c)
          buffer = Buffer.concat(chunks)
        } catch (e2) {
          notes.push(`${label} retry fail: ${e2?.message || e2}`)
          buffer = null
        }
      }
      if (Buffer.isBuffer(buffer) && buffer.length) { found = u; break }
      buffer = null
    }

    if (!found || !buffer) throw new Error('View-Once media download nahi ho saki')

    const fromLabel = String(chat).endsWith('@g.us') ? `Group (${bare(chat)})` : `+${bare(chat)}`
    const senderNum = bare(ctx.participant || chat)
    const caption = [
      '🔓 *View-Once Saved to (You) Personal Chat*',
      `▸ *From:* +${senderNum}`,
      `▸ *Chat:* ${fromLabel}`,
      found.media.caption ? `▸ *Caption:* ${found.media.caption}` : ''
    ].filter(Boolean).join('\n')

    if (found.type === 'image') {
      await rawSend(selfJid, { image: buffer, caption, mimetype: found.media.mimetype || 'image/jpeg' }, sendOpts)
    } else if (found.type === 'video') {
      await rawSend(selfJid, { video: buffer, caption, mimetype: found.media.mimetype || 'video/mp4' }, sendOpts)
    } else {
      await rawSend(selfJid, { audio: buffer, mimetype: found.media.mimetype || 'audio/ogg; codecs=opus', ptt: !!found.media.ptt }, sendOpts)
      await rawSend(selfJid, { text: caption }, sendOpts)
    }
  } catch (e) {
    await tell(`❌ *.${cmdName}* fail ho gaya\n💬 *Chat:* ${bare(chat)}\n⚠️ ${e?.message || e}\n\n💡 View-Once kholne se pehle reply karein ya *.autoview on* rakhein.`)
  }
}

setInterval(evict, 10 * 60 * 1000).unref?.()

module.exports = {
  capture,
  getCached,
  find,
  unwrapVO,
  rememberWAMessage,
  getStoredWAMessage,
  selfPersonalJid,
  vvName,
  setVvName,
  BUILTIN,
  runVV
}
