// cr: Abdul MD
// lib/pairverify.js — Pre-Use Number Verification Gate for Paired Sub-Bots + Instant Owner Auto-Verify Reply
'use strict'

const config = require('../config.js')
const owners = require('./owners.js')
const st = require('./jstore.js').open('pairverify', {
  enabled: true,
  verified: {},
  pending: {},
  lids: {},
  publicOrigin: ''
})

const PROMPT_COOLDOWN_MS = 3 * 60 * 1000
const lastPromptSent = new Map()

function cleanDigits(raw) {
  return config.toDigits(raw)
}

function isEnabled() {
  return st.data.enabled !== false
}

function setEnabled(val) {
  st.data.enabled = !!val
  st.flush()
  return st.data.enabled
}

function getOwnerVerifyNumber() {
  return cleanDigits(config.OWNER_NUMBER || global.OWNER_NUMBER || '923554604588') || '923554604588'
}

function getPublicOrigin() {
  const envUrl = String(process.env.PUBLIC_URL || '').trim().replace(/\/+$/, '')
  if (/^https?:\/\//i.test(envUrl)) return envUrl
  const rwDomain = String(process.env.RAILWAY_PUBLIC_DOMAIN || '').trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '')
  if (rwDomain) return `https://${rwDomain}`
  const saved = String(st.data.publicOrigin || '').trim().replace(/\/+$/, '')
  if (/^https?:\/\//i.test(saved)) return saved
  return ''
}

function rememberOriginFromReq(req) {
  try {
    const host = String(req?.headers?.['x-forwarded-host'] || req?.headers?.host || '').split(',')[0].trim()
    if (!host || /^(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?$/i.test(host)) return
    const proto = String(req?.headers?.['x-forwarded-proto'] || 'https').split(',')[0].trim().toLowerCase()
    const origin = `${proto === 'http' ? 'http' : 'https'}://${host}`
    if (st.data.publicOrigin !== origin) {
      st.data.publicOrigin = origin
      st.save()
    }
  } catch {}
}

function getWaRedirectUrl(phone) {
  const ownerNum = getOwnerVerifyNumber()
  const p = cleanDigits(phone)
  const prefill = (p && p.length >= 10 && p.length <= 15) ? `VERIFY ${p}` : 'VERIFY'
  return `https://wa.me/${ownerNum}?text=${encodeURIComponent(prefill)}`
}

function getVerifyLink(phone) {
  const origin = getPublicOrigin()
  const ownerSlug = 's' + getOwnerVerifyNumber()
  const p = cleanDigits(phone)
  if (origin) {
    return (p && p.length >= 10 && p.length <= 15) ? `${origin}/${ownerSlug}/${p}` : `${origin}/${ownerSlug}`
  }
  return getWaRedirectUrl(p)
}

function isVerified(phoneOrJid, lidOrJid) {
  if (!isEnabled()) return true
  const p = cleanDigits(phoneOrJid)
  const l = cleanDigits(lidOrJid)

  // Owner is always verified
  if (p && (p === getOwnerVerifyNumber() || owners.isOwner(p))) return true
  if (l && owners.isOwner(l)) return true

  if (!st.data.verified) st.data.verified = {}
  if (!st.data.lids) st.data.lids = {}

  if (p && st.data.verified[p]) return true
  if (l && st.data.verified[l]) return true
  if (l && st.data.lids[l] && st.data.verified[st.data.lids[l]]) return true
  if (p && st.data.lids[p] && st.data.verified[st.data.lids[p]]) return true
  return false
}

function registerPending(phoneOrJid, meta = {}) {
  const p = cleanDigits(phoneOrJid)
  if (!p || isVerified(p, meta.lid)) return false
  if (!st.data.pending) st.data.pending = {}
  if (!st.data.lids) st.data.lids = {}
  const lid = cleanDigits(meta.lid)
  if (lid && lid !== p) st.data.lids[lid] = p
  const prev = st.data.pending[p] || {}
  st.data.pending[p] = {
    pairedAt: prev.pairedAt || Date.now(),
    updatedAt: Date.now(),
    serverId: meta.serverId || prev.serverId || 1,
    lid: lid || prev.lid || ''
  }
  st.save()
  return true
}

function markVerified(phoneOrJid, meta = {}) {
  const p = cleanDigits(phoneOrJid)
  const lid = cleanDigits(meta.lid)
  if (!p && !lid) return null
  if (!st.data.verified) st.data.verified = {}
  if (!st.data.pending) st.data.pending = {}
  if (!st.data.lids) st.data.lids = {}

  const now = Date.now()
  const primary = p || st.data.lids[lid] || lid
  const entry = {
    at: now,
    by: meta.by || 'wa_verify',
    lid: lid || (st.data.pending[primary]?.lid) || ''
  }
  st.data.verified[primary] = entry
  if (lid) {
    st.data.lids[lid] = primary
    st.data.verified[lid] = { at: now, by: entry.by, phone: primary }
  }
  if (entry.lid && entry.lid !== lid) {
    st.data.lids[entry.lid] = primary
    st.data.verified[entry.lid] = { at: now, by: entry.by, phone: primary }
  }
  delete st.data.pending[primary]
  if (lid) delete st.data.pending[lid]
  st.flush()
  console.log(`[PAIRVERIFY] ✅ Verified +${config.maskPhone(primary)} (by=${entry.by})`)
  return primary
}

function unverify(phoneOrJid) {
  const p = cleanDigits(phoneOrJid)
  if (!p) return false
  if (!st.data.verified) st.data.verified = {}
  const rec = st.data.verified[p]
  delete st.data.verified[p]
  if (rec?.lid) delete st.data.verified[rec.lid]
  if (st.data.lids) {
    for (const [k, v] of Object.entries(st.data.lids)) {
      if (v === p) delete st.data.verified[k]
    }
  }
  st.flush()
  return !!rec
}

function buildPromptMessage(phone) {
  const ownerNum = getOwnerVerifyNumber()
  const link = getVerifyLink(phone)
  const botName = config.botName || 'Abdul MD'
  return [
    `🔐 *VERIFY YOUR NUMBER — ${botName.toUpperCase()}*`,
    '',
    '⚠️ Bot use karne se pehle apna WhatsApp number verify karna zaroori hai!',
    '',
    '╭───「 ✅ *VERIFICATION STEPS* 」───╮',
    '│ 1️⃣ Neeche diye gaye short redirect link par click karein:',
    `│ 👉 ${link}`,
    '│',
    `│ 2️⃣ WhatsApp open hoga (+${ownerNum}) — bas *VERIFY* message *Send* kar dein.`,
    '│ 3️⃣ Foren reply milega: *"Number has been verified"* aur aap ka bot unlock ho jayega!',
    '╰──────────────────────────────────╯',
    '',
    `📱 *Verify Number:* +${ownerNum}`,
    `🔗 *Short Link:* ${link}`
  ].join('\n')
}

function buildVerifiedReply(phone) {
  const botName = config.botName || 'Abdul MD'
  const displayNum = (phone && phone.length >= 10 && phone.length <= 15) ? `+${phone}` : 'Your WhatsApp'
  return [
    '✅ *YOUR NUMBER HAS BEEN VERIFIED!*',
    '',
    '╭───「 🎉 *VERIFICATION COMPLETE* 」───╮',
    `│ 📱 *Number* : ${displayNum}`,
    '│ 🔓 *Status* : Verified & Unlocked',
    `│ 🤖 *Bot*    : ${botName}`,
    '╰─────────────────────────────────────╯',
    '',
    'Mubarak ho! Aap ka WhatsApp number successfully verify ho chuka hai.',
    `Ab aap apne paired bot par *${config.prefix || '.'}menu* bhej kar tamam commands use kar sakte hain! 🚀`
  ].join('\n')
}

async function sendPairPromptOnce(subSock, phone, lid, serverId) {
  try {
    if (!isEnabled()) return false
    const p = cleanDigits(phone || subSock?.user?.id)
    const l = cleanDigits(lid || subSock?.user?.lid)
    if (!p || isVerified(p, l)) return false

    registerPending(p, { serverId, lid: l })

    const now = Date.now()
    const prevSent = lastPromptSent.get(p) || 0
    if ((now - prevSent) < PROMPT_COOLDOWN_MS) return false
    lastPromptSent.set(p, now)

    const targetJid = `${p}@s.whatsapp.net`
    const text = buildPromptMessage(p)
    const sendFn = (typeof subSock.__rawSend === 'function')
      ? subSock.__rawSend
      : (typeof subSock.sendMessage === 'function' ? subSock.sendMessage.bind(subSock) : null)
    if (!sendFn) return false

    setTimeout(async () => {
      try {
        if (isVerified(p, l)) return
        await sendFn(targetJid, { text })
        console.log(`[PAIRVERIFY] Sent verification prompt to +${config.maskPhone(p)} (Server ${serverId || 1})`)
      } catch (err) {
        console.log(`[PAIRVERIFY] Prompt send warning (+${config.maskPhone(p)}): ${err?.message || err}`)
      }
    }, 2500)
    return true
  } catch {
    return false
  }
}

function parseVerifyIntent(body) {
  const text = String(body || '').trim()
  if (!text || text.length > 100) return null
  // Avoid clashing with RPG ".verify Name.Age" registration format
  if (/^[./!#]\s*verify\s+[a-z]+\.\d+/i.test(text)) return null
  // Must mention verify / varify / verfy / verification
  if (!/\b(?:verify|varify|verfy|verifiy|verification)\b/i.test(text)) return null

  const numHit = text.match(/(?:\+?\d[\d\s\-()]{8,18}\d)/)
  let explicitPhone = ''
  if (numHit) {
    const d = cleanDigits(numHit[0])
    if (d.length >= 10 && d.length <= 15) explicitPhone = d
  }
  return { matched: true, explicitPhone }
}

// Runs on the Owner's Main Bot (923554604588) for incoming private chats
async function handleIncomingVerification(sock, msg, { from, sender, body }) {
  try {
    if (!body || !from || from.endsWith('@g.us') || msg?.key?.fromMe) return false
    const intent = parseVerifyIntent(body)
    if (!intent) return false

    const k = msg?.key || {}
    const jidCandidates = [k.senderPn, k.remoteJidAlt, k.participantPn, k.participantAlt, k.participant_pn, sender, from].filter(Boolean)

    let senderPhone = ''
    let senderLid = ''
    for (const j of jidCandidates) {
      const s = String(j)
      if (s.endsWith('@lid')) {
        if (!senderLid) senderLid = cleanDigits(s)
      } else {
        const d = cleanDigits(s)
        if (d.length >= 10 && d.length <= 15 && !senderPhone) senderPhone = d
      }
    }

    // Verify both the explicit number from redirect link (if present) and the actual sender's phone/LID
    const primaryPhone = intent.explicitPhone || senderPhone || (senderLid && st.data.lids?.[senderLid]) || ''
    if (primaryPhone) {
      markVerified(primaryPhone, { lid: senderLid, by: 'wa_verify' })
    }
    if (senderPhone && senderPhone !== primaryPhone) {
      markVerified(senderPhone, { lid: senderLid, by: 'wa_verify' })
    }
    if (!primaryPhone && senderLid) {
      // Pure LID fallback: verify LID directly & link if there's a matching pending LID
      markVerified(senderLid, { lid: senderLid, by: 'wa_verify_lid' })
    }

    const replyText = buildVerifiedReply(primaryPhone || senderPhone)
    const sendFn = (typeof sock.__rawSend === 'function')
      ? sock.__rawSend
      : sock.sendMessage.bind(sock)

    await sendFn(from, { text: replyText }, { quoted: msg })
    return true
  } catch (err) {
    console.log('[PAIRVERIFY] Incoming verification error:', err?.message || err)
    return false
  }
}

function listStats() {
  const verifiedObj = st.data.verified || {}
  const pendingObj = st.data.pending || {}
  // Deduplicate LID mirror entries when counting unique verified phone numbers
  const verifiedPhones = Object.entries(verifiedObj)
    .filter(([k, v]) => !v?.phone && k.length >= 10)
    .map(([phone, v]) => ({ phone, at: v.at || 0, by: v.by || 'wa_verify' }))
    .sort((a, b) => b.at - a.at)
  const pendingPhones = Object.entries(pendingObj)
    .map(([phone, v]) => ({ phone, pairedAt: v.pairedAt || 0, serverId: v.serverId || 1 }))
    .sort((a, b) => b.pairedAt - a.pairedAt)
  return {
    enabled: isEnabled(),
    ownerNumber: getOwnerVerifyNumber(),
    verifyLink: getVerifyLink(''),
    verifiedCount: verifiedPhones.length,
    pendingCount: pendingPhones.length,
    verified: verifiedPhones,
    pending: pendingPhones
  }
}

module.exports = {
  isEnabled,
  setEnabled,
  getOwnerVerifyNumber,
  getPublicOrigin,
  rememberOriginFromReq,
  getWaRedirectUrl,
  getVerifyLink,
  isVerified,
  registerPending,
  markVerified,
  unverify,
  buildPromptMessage,
  buildVerifiedReply,
  sendPairPromptOnce,
  handleIncomingVerification,
  listStats
}
