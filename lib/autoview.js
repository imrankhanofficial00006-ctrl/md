// cr: Abdul MD
// lib/autoview.js — Auto-Capture & Upload incoming View-Once STRICTLY to (You) Personal Chat (Premium & Owner)
'use strict'

const baileys = require('@whiskeysockets/baileys')
const silentLogger = require('pino')({ level: 'silent' })
const st = require('./jstore.js').open('autoview', { enabled: false, users: {} })
const vo = require('./viewonce.js')

const sentIds = new Set()

function bare(j) {
  return String(j || '').split('@')[0].split(':')[0].replace(/\D/g, '')
}

function ensureUsers() {
  if (!st.data.users || typeof st.data.users !== 'object') {
    st.data.users = {}
  }
  return st.data.users
}

function isEnabled(accountId) {
  const users = ensureUsers()
  const id = bare(accountId)
  if (id && Object.prototype.hasOwnProperty.call(users, id)) {
    return !!users[id]
  }
  return !!st.data.enabled
}

function setEnabled(accountIdOrVal, maybeVal) {
  const users = ensureUsers()
  if (typeof accountIdOrVal === 'boolean' && maybeVal === undefined) {
    st.data.enabled = !!accountIdOrVal
    st.save()
    return st.data.enabled
  }
  const id = bare(accountIdOrVal)
  const val = !!maybeVal
  if (id) {
    users[id] = val
  } else {
    st.data.enabled = val
  }
  st.save()
  return val
}

function hasAutoViewAccess(selfJid) {
  if (!selfJid) return false
  try {
    if (require('./owners.js').isOwner(selfJid)) return true
  } catch {}
  try {
    if (require('./referral.js').getInfo(selfJid).isPremium) return true
  } catch {}
  try {
    if (require('./adapter/owner.js').isPremium(selfJid)) return true
  } catch {}
  return false
}

// Always target "(You) / Message yourself" personal chat of the connected WhatsApp account
function getSelfPersonalJid(sock) {
  return vo.selfPersonalJid(sock)
}

function installAutoView(sock) {
  if (!sock || sock.__abdulAutoView) return
  sock.__abdulAutoView = true

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    try {
      if (type !== 'notify' && type !== 'append') return
      const selfJid = getSelfPersonalJid(sock)
      if (!selfJid) return
      const selfId = bare(selfJid)
      if (!isEnabled(selfId)) return
      if (!hasAutoViewAccess(selfJid)) return

      const rawSend = sock.__rawSend || sock.sendMessage.bind(sock)

      for (const msg of messages) {
        const chat = msg.key?.remoteJid
        const msgId = msg.key?.id
        if (!chat || !msgId || chat === 'status@broadcast' || chat.endsWith('@newsletter')) continue

        // Skip old history messages on 'append' (only process fresh messages < 2 min old)
        if (type === 'append') {
          const ts = Number(msg.messageTimestamp || 0)
          if (!ts || (Date.now() / 1000 - ts) > 120) continue
        }

        // Prevent infinite loop on messages already uploaded into (You) personal chat
        if (msg.key.fromMe && bare(chat) === selfId && !chat.endsWith('@g.us')) continue

        // Deduplicate so the same View-Once is never uploaded twice
        if (sentIds.has(msgId)) continue

        const unwrapped = vo.unwrapVO(msg.message)
        if (!unwrapped || !unwrapped.flagged) continue

        sentIds.add(msgId)
        if (sentIds.size > 1000) sentIds.delete(sentIds.values().next().value)

        // Capture & await download via lib/viewonce.js
        let cached = null
        try {
          await vo.capture(sock, msg)
          cached = await vo.getCached(msgId)
        } catch {}

        let buf = cached?.buf || null
        const kind = (cached?.kind || unwrapped.kind || '').replace('Message', '')
        const mime = cached?.mime || unwrapped.node?.mimetype || ''
        const captionText = cached?.caption || unwrapped.node?.caption || ''
        const ptt = !!(cached?.ptt ?? unwrapped.node?.ptt)

        if (!buf || !buf.length) {
          try {
            const innerMsg = { [unwrapped.kind]: unwrapped.node }
            buf = await baileys.downloadMediaMessage(
              { key: msg.key, message: innerMsg },
              'buffer',
              {},
              { logger: silentLogger, reuploadRequest: (m) => sock.updateMediaMessage(m) }
            )
          } catch {}
        }

        if (!buf || !buf.length) {
          try {
            const stream = await baileys.downloadContentFromMessage(unwrapped.node, kind)
            const chunks = []
            for await (const c of stream) chunks.push(c)
            buf = Buffer.concat(chunks)
          } catch {}
        }

        if (!buf || !buf.length) continue

        const senderNum = bare(msg.key.participant || chat)
        const fromLabel = chat.endsWith('@g.us') ? `Group (${bare(chat)})` : `Personal Chat (+${bare(chat)})`
        const cap = [
          '👁️ *AutoView (VIP) — View-Once Uploaded to (You)*',
          `▸ *From:* +${senderNum} (${msg.pushName || 'User'})`,
          `▸ *Chat:* ${fromLabel}`,
          captionText ? `▸ *Caption:* ${captionText}` : ''
        ].filter(Boolean).join('\n')

        // Upload STRICTLY to (You) personal chat (NO cross-chat quote, NEVER sent to open chat!)
        if (kind === 'image') {
          await rawSend(selfJid, { image: buf, mimetype: mime || 'image/jpeg', caption: cap })
        } else if (kind === 'video') {
          await rawSend(selfJid, { video: buf, mimetype: mime || 'video/mp4', caption: cap })
        } else if (kind === 'audio') {
          await rawSend(selfJid, { audio: buf, mimetype: mime || 'audio/ogg; codecs=opus', ptt })
          await rawSend(selfJid, { text: cap })
        }
      }
    } catch (e) {
      console.log('[AUTOVIEW] error:', e?.message || e)
    }
  })
}

module.exports = { isEnabled, setEnabled, installAutoView, hasAutoViewAccess }
