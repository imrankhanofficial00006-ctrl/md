// cr: Abdul MD
// lib/antidelete.js — Unified AntiDelete Engine (Chat Mode + Personal Inbox Mode + OFF)
// Modes:
//   'chat'  (.antidelete on / .antidelete chat)  -> Deleted message usi chat mein dikhaye
//   'inbox' (.antidelete inbox)                  -> Deleted message aap ki personal chat (You / Inbox) mein bheje
//   'off'   (.antidelete off)                    -> Band
'use strict'

const baileys = require('@whiskeysockets/baileys')
const silentLogger = require('pino')({ level: 'silent' })
const { createStore } = require('./store.js')
const vo = require('./viewonce.js')

const store = createStore('antidelete', {
  mode: 'off',       // global mode: 'off' | 'chat' | 'inbox'
  accounts: {},      // per-connected-account global mode (supports main bot + subbots independently)
  groups: {}         // optional per-group override ('chat' | 'off') set by group admins
})

const D = store.data
D.accounts = D.accounts || {}
D.groups = D.groups || {}
if (!['off', 'chat', 'inbox'].includes(D.mode)) D.mode = 'off'

// Bounded in-memory caches (RAM safe for Railway / Termux)
const msgCache = new Map()      // `${acct}:${msgId}` -> { msg, chat, sender, pushName, ts, type, text, caption, mime, fileName, ptt, gif, isViewOnce }
const mediaCache = new Map()    // `${acct}:${msgId}` -> Buffer
const handledRevokes = new Set()
const groupNameCache = new Map() // jid -> { name, at }

const MAX_MSG_CACHE = 1500
const MAX_MEDIA_CACHE = 80
const MAX_MEDIA_BYTES = 15 * 1024 * 1024 // 15 MB cap per media item
const MSG_TTL_MS = 12 * 60 * 60 * 1000   // 12 hours

function bare(j) {
  return String(j || '').split('@')[0].split(':')[0]
}

function resolveSenderJid(msg, chat) {
  const k = msg?.key || {}
  const cand = k.participantAlt || msg?.participantAlt || k.participant || msg?.participant || (chat && !chat.endsWith('@g.us') ? chat : '')
  if (cand && !String(cand).endsWith('@lid')) return cand
  return k.participant || msg?.participant || chat || ''
}

function acctKey(sock) {
  return bare(sock?.user?.id) || 'main'
}

function getPersonalInboxJid(sock) {
  return vo.selfPersonalJid(sock)
}

function getGlobalMode(sock) {
  const ak = acctKey(sock)
  if (D.accounts[ak] && ['off', 'chat', 'inbox'].includes(D.accounts[ak])) {
    return D.accounts[ak]
  }
  return D.mode || 'off'
}

function setGlobalMode(sock, mode) {
  const m = ['off', 'chat', 'inbox'].includes(mode) ? mode : 'off'
  const ak = acctKey(sock)
  D.accounts[ak] = m
  D.mode = m
  // Clear conflicting per-group overrides when owner changes global mode
  if (m === 'off') {
    for (const k of Object.keys(D.groups)) delete D.groups[k]
  }
  store.save()
  return m
}

function setGroupMode(chatJid, mode) {
  const m = ['off', 'chat'].includes(mode) ? mode : 'off'
  if (m === 'off') D.groups[chatJid] = 'off'
  else D.groups[chatJid] = 'chat'
  store.save()
  return m
}

function clearGroupOverride(chatJid) {
  if (chatJid && D.groups[chatJid]) {
    delete D.groups[chatJid]
    store.save()
  }
}

function getEffectiveMode(sock, chatJid) {
  if (chatJid && D.groups[chatJid]) {
    const gm = D.groups[chatJid]
    // If owner turned on global inbox mode, inbox takes priority unless explicitly off in group
    const globalM = getGlobalMode(sock)
    if (globalM === 'inbox') return 'inbox'
    return gm
  }
  return getGlobalMode(sock)
}

function getStats(sock, chatJid) {
  return {
    globalMode: getGlobalMode(sock),
    effectiveMode: getEffectiveMode(sock, chatJid),
    groupOverride: chatJid ? (D.groups[chatJid] || null) : null,
    cachedMessages: msgCache.size,
    cachedMedia: mediaCache.size
  }
}

// Unwrap ephemeral / viewOnce / documentWithCaption wrappers cleanly
function unwrapMessage(rawMsg) {
  let cur = baileys.normalizeMessageContent ? baileys.normalizeMessageContent(rawMsg) : rawMsg
  let isViewOnce = false
  for (let i = 0; i < 6 && cur; i++) {
    const v = cur.viewOnceMessage || cur.viewOnceMessageV2 || cur.viewOnceMessageV2Extension
    if (v?.message) { isViewOnce = true; cur = v.message; continue }
    const wrap = cur.ephemeralMessage || cur.documentWithCaptionMessage
    if (wrap?.message) { cur = wrap.message; continue }
    break
  }
  return { content: cur, isViewOnce }
}

function extractMeta(msg) {
  const { content, isViewOnce } = unwrapMessage(msg.message)
  if (!content) return null
  if (content.protocolMessage || content.reactionMessage || content.senderKeyDistributionMessage) return null

  let type = 'unknown'
  let text = ''
  let caption = ''
  let mime = ''
  let fileName = ''
  let ptt = false
  let gif = false
  let mediaNode = null
  let dlKind = null

  if (typeof content.conversation === 'string') {
    type = 'text'
    text = content.conversation
  } else if (content.extendedTextMessage) {
    type = 'text'
    text = content.extendedTextMessage.text || ''
  } else if (content.imageMessage) {
    type = isViewOnce ? 'viewonce_image' : 'image'
    caption = content.imageMessage.caption || ''
    mime = content.imageMessage.mimetype || 'image/jpeg'
    mediaNode = content.imageMessage
    dlKind = 'image'
  } else if (content.videoMessage) {
    type = isViewOnce ? 'viewonce_video' : 'video'
    caption = content.videoMessage.caption || ''
    mime = content.videoMessage.mimetype || 'video/mp4'
    gif = !!content.videoMessage.gifPlayback
    mediaNode = content.videoMessage
    dlKind = 'video'
  } else if (content.audioMessage) {
    type = isViewOnce ? 'viewonce_audio' : (content.audioMessage.ptt ? 'voice' : 'audio')
    mime = content.audioMessage.mimetype || 'audio/ogg; codecs=opus'
    ptt = !!content.audioMessage.ptt
    mediaNode = content.audioMessage
    dlKind = 'audio'
  } else if (content.stickerMessage) {
    type = 'sticker'
    mime = content.stickerMessage.mimetype || 'image/webp'
    mediaNode = content.stickerMessage
    dlKind = 'sticker'
  } else if (content.documentMessage) {
    type = 'document'
    caption = content.documentMessage.caption || ''
    mime = content.documentMessage.mimetype || 'application/octet-stream'
    fileName = content.documentMessage.fileName || 'file'
    mediaNode = content.documentMessage
    dlKind = 'document'
  } else if (content.contactMessage) {
    type = 'contact'
    text = `${content.contactMessage.displayName || 'Contact'}`
  } else if (content.locationMessage) {
    type = 'location'
    const loc = content.locationMessage
    text = `${loc.name || 'Location'} (${loc.degreesLatitude}, ${loc.degreesLongitude})`
  } else if (content.pollCreationMessage || content.pollCreationMessageV2 || content.pollCreationMessageV3) {
    type = 'poll'
    const p = content.pollCreationMessage || content.pollCreationMessageV2 || content.pollCreationMessageV3
    const opts = (p.options || []).map((o) => o.optionName).filter(Boolean).join(', ')
    text = `${p.name || 'Poll'}${opts ? ` [${opts}]` : ''}`
  } else {
    return null
  }

  return { type, text, caption, mime, fileName, ptt, gif, isViewOnce, mediaNode, dlKind, content }
}

async function downloadMediaBuffer(sock, entry) {
  if (!entry || !entry.mediaNode || !entry.dlKind) return null
  const fileLen = Number(entry.mediaNode.fileLength?.low || entry.mediaNode.fileLength || 0)
  if (fileLen > MAX_MEDIA_BYTES) return null

  try {
    const stream = await baileys.downloadContentFromMessage(entry.mediaNode, entry.dlKind)
    const chunks = []
    let total = 0
    for await (const chunk of stream) {
      total += chunk.length
      if (total > MAX_MEDIA_BYTES) return null
      chunks.push(chunk)
    }
    if (chunks.length) return Buffer.concat(chunks)
  } catch {}

  try {
    const innerKey = `${entry.dlKind}Message`
    const buf = await baileys.downloadMediaMessage(
      { key: entry.msg.key, message: { [innerKey]: entry.mediaNode } },
      'buffer',
      {},
      { logger: silentLogger, reuploadRequest: (m) => sock.updateMediaMessage(m) }
    )
    if (buf && buf.length && buf.length <= MAX_MEDIA_BYTES) return buf
  } catch {}

  return null
}

async function getGroupLabel(sock, jid) {
  if (!jid || !jid.endsWith('@g.us')) return `Personal Chat (+${bare(jid)})`
  const cached = groupNameCache.get(jid)
  if (cached && (Date.now() - cached.at) < 10 * 60 * 1000) return `Group: ${cached.name}`
  try {
    const meta = await sock.groupMetadata(jid)
    const name = meta?.subject || bare(jid)
    groupNameCache.set(jid, { name, at: Date.now() })
    if (groupNameCache.size > 300) groupNameCache.delete(groupNameCache.keys().next().value)
    return `Group: ${name}`
  } catch {
    return `Group (${bare(jid)})`
  }
}

function formatPktTime(tsSec) {
  try {
    const d = tsSec ? new Date(Number(tsSec) * 1000) : new Date()
    return d.toLocaleTimeString('en-US', { timeZone: 'Asia/Karachi', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })
  } catch {
    return new Date().toLocaleTimeString()
  }
}

const TYPE_LABELS = {
  text: '💬 Text Message',
  image: '🖼️ Photo',
  video: '🎬 Video',
  voice: '🎤 Voice Note',
  audio: '🎵 Audio',
  sticker: '🎨 Sticker',
  document: '📄 Document',
  viewonce_image: '👁️ View-Once Photo',
  viewonce_video: '👁️ View-Once Video',
  viewonce_audio: '👁️ View-Once Voice',
  contact: '👤 Contact',
  location: '📍 Location',
  poll: '📊 Poll'
}

async function handleRevoke(sock, chatJid, revokedMsgId, deleterJid) {
  if (!chatJid || !revokedMsgId) return
  const ak = acctKey(sock)
  const dedupKey = `${ak}:${revokedMsgId}`
  if (handledRevokes.has(dedupKey)) return

  const mode = getEffectiveMode(sock, chatJid)
  if (mode === 'off') return

  const entry = msgCache.get(dedupKey)
  if (!entry) return

  // Skip bot's own messages (including antidelete alerts) to prevent infinite loops
  if (entry.msg?.key?.fromMe) return

  handledRevokes.add(dedupKey)
  if (handledRevokes.size > 1500) handledRevokes.delete(handledRevokes.values().next().value)

  const selfJid = getPersonalInboxJid(sock)
  const targetJid = mode === 'inbox' ? (selfJid || chatJid) : chatJid
  const isInbox = mode === 'inbox'

  // Skip if someone deleted inside (You) personal chat itself while in inbox mode
  if (isInbox && bare(chatJid) === bare(selfJid) && !chatJid.endsWith('@g.us')) return

  const who = entry.sender || deleterJid || chatJid
  const whoNum = bare(who)
  const whoName = entry.pushName || whoNum
  const chatLabel = await getGroupLabel(sock, chatJid)
  const timeStr = formatPktTime(entry.ts)
  const typeLabel = TYPE_LABELS[entry.type] || entry.type

  const headerLines = [
    isInbox
      ? '🗑️ *ANTIDELETE — DELETED MESSAGE (INBOX)*'
      : '🗑️ *ANTIDELETE — MESSAGE RECOVERED*',
    `▸ *Sender:* @${whoNum} (${whoName})`,
    ...(isInbox ? [`▸ *Chat:* ${chatLabel}`] : []),
    `▸ *Type:* ${typeLabel}`,
    `▸ *Time:* ${timeStr}`
  ]

  const rawSend = sock.__rawSend || sock.sendMessage.bind(sock)
  const sendOpts = isInbox ? {} : { quoted: entry.msg }

  try {
    // TEXT / CONTACT / LOCATION / POLL
    if (['text', 'contact', 'location', 'poll'].includes(entry.type)) {
      const body = [
        ...headerLines,
        '──────────────────────',
        entry.text || '_(Khali paigham)_'
      ].join('\n')
      await rawSend(targetJid, { text: body, mentions: [who] }, sendOpts)
      return
    }

    // MEDIA TYPES: fetch from proactive buffer cache or download now
    let buf = mediaCache.get(dedupKey) || null
    if (!buf || !buf.length) {
      buf = await downloadMediaBuffer(sock, entry)
    }

    const capLines = [
      ...headerLines,
      ...(entry.caption ? [`▸ *Caption:* ${entry.caption}`] : []),
      ...(entry.fileName ? [`▸ *File:* ${entry.fileName}`] : [])
    ].join('\n')

    if (buf && buf.length) {
      if (entry.dlKind === 'image') {
        await rawSend(targetJid, { image: buf, mimetype: entry.mime || 'image/jpeg', caption: capLines, mentions: [who] }, sendOpts)
      } else if (entry.dlKind === 'video') {
        await rawSend(targetJid, { video: buf, mimetype: entry.mime || 'video/mp4', caption: capLines, gifPlayback: entry.gif, mentions: [who] }, sendOpts)
      } else if (entry.dlKind === 'audio') {
        await rawSend(targetJid, { text: capLines, mentions: [who] }, sendOpts)
        await rawSend(targetJid, { audio: buf, mimetype: entry.mime || 'audio/ogg; codecs=opus', ptt: entry.ptt })
      } else if (entry.dlKind === 'sticker') {
        await rawSend(targetJid, { text: capLines, mentions: [who] }, sendOpts)
        await rawSend(targetJid, { sticker: buf })
      } else if (entry.dlKind === 'document') {
        await rawSend(targetJid, { document: buf, mimetype: entry.mime || 'application/octet-stream', fileName: entry.fileName || 'file', caption: capLines, mentions: [who] }, sendOpts)
      } else {
        await rawSend(targetJid, { text: capLines, mentions: [who] }, sendOpts)
      }
      return
    }

    // Fallback: try native forward + header if buffer couldn't be fetched
    await rawSend(targetJid, { text: capLines, mentions: [who] }, sendOpts)
    await rawSend(targetJid, { forward: entry.msg }).catch(() => {})
  } catch (err) {
    console.log('[ANTIDELETE] Send error:', err?.message || err)
  } finally {
    msgCache.delete(dedupKey)
    mediaCache.delete(dedupKey)
  }
}

function pruneCaches() {
  const now = Date.now()
  if (msgCache.size > MAX_MSG_CACHE) {
    for (const [k, v] of msgCache) {
      if (msgCache.size <= MAX_MSG_CACHE - 100 && (now - v.cachedAt) < MSG_TTL_MS) break
      msgCache.delete(k)
      mediaCache.delete(k)
    }
  }
  while (mediaCache.size > MAX_MEDIA_CACHE) {
    mediaCache.delete(mediaCache.keys().next().value)
  }
}

function installAntiDelete(sock) {
  if (!sock || sock.__abdulAntiDelete) return
  sock.__abdulAntiDelete = true

  // Listener 1: Cache incoming messages + detect protocolMessage REVOKE
  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    try {
      if (type !== 'notify' && type !== 'append') return
      const ak = acctKey(sock)

      for (const msg of messages) {
        const chat = msg?.key?.remoteJid
        const msgId = msg?.key?.id
        if (!chat || !msgId || chat === 'status@broadcast' || chat.endsWith('@newsletter')) continue
        if (!msg.message) continue

        // Skip stale history sync on 'append'
        if (type === 'append') {
          const ts = Number(msg.messageTimestamp || 0)
          if (!ts || (Date.now() / 1000 - ts) > 120) continue
        }

        const norm = baileys.normalizeMessageContent ? baileys.normalizeMessageContent(msg.message) : msg.message
        const pm = norm?.protocolMessage
        if (pm && (pm.type === 0 || pm.type === 'REVOKE') && pm.key?.id) {
          const revokeChat = pm.key.remoteJid || chat
          const deleter = resolveSenderJid(msg, chat)
          handleRevoke(sock, revokeChat, pm.key.id, deleter).catch(() => {})
          continue
        }

        // Skip bot's own outgoing messages from caching
        if (msg.key.fromMe) continue

        const meta = extractMeta(msg)
        if (!meta) continue

        const key = `${ak}:${msgId}`
        const sender = chat.endsWith('@g.us') ? resolveSenderJid(msg, chat) : (msg.key?.remoteJidAlt || chat)
        const entry = {
          msg,
          chat,
          sender,
          pushName: msg.pushName || '',
          ts: Number(msg.messageTimestamp || Math.floor(Date.now() / 1000)),
          cachedAt: Date.now(),
          ...meta
        }
        msgCache.set(key, entry)
        pruneCaches()

        // Proactively buffer media while AntiDelete is ON so deleted photos/videos/VN never fail!
        if (entry.mediaNode && getEffectiveMode(sock, chat) !== 'off') {
          downloadMediaBuffer(sock, entry).then((buf) => {
            if (buf && buf.length && msgCache.has(key)) {
              mediaCache.set(key, buf)
              pruneCaches()
            }
          }).catch(() => {})
        }
      }
    } catch (e) {
      console.log('[ANTIDELETE:upsert]', e?.message || e)
    }
  })

  // Listener 2: Catch Baileys messages.update REVOKE events (stubType 1 / null message)
  sock.ev.on('messages.update', async (updates) => {
    try {
      for (const u of (updates || [])) {
        const key = u?.key
        const upd = u?.update
        if (!key?.remoteJid || !key?.id) continue
        const stub = upd?.messageStubType
        const pm = upd?.message?.protocolMessage
        const isRevoke =
          stub === 1 ||
          stub === 68 ||
          stub === 'REVOKE' ||
          (pm && (pm.type === 0 || pm.type === 'REVOKE'))
        if (isRevoke) {
          const revId = pm?.key?.id || key.id
          const revWho = key.participantAlt || key.participant || key.remoteJid
          handleRevoke(sock, key.remoteJid, revId, revWho).catch(() => {})
        }
      }
    } catch (e) {
      console.log('[ANTIDELETE:update]', e?.message || e)
    }
  })
}

module.exports = {
  installAntiDelete,
  getGlobalMode,
  setGlobalMode,
  setGroupMode,
  clearGroupOverride,
  getEffectiveMode,
  getStats,
  getPersonalInboxJid
}
