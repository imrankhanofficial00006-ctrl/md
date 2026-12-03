// cr: Abdul MD
// lib/waotp.js — WhatsApp OTP / Verification Code Generator & Direct Notification Sender (@lid safe)
'use strict'

const crypto = require('crypto')
const st = require('./jstore.js').open('waotp', { pending: {}, verified: {} })

const OTP_TTL_MS = 5 * 60 * 1000 // 5 minutes
const COOLDOWN_MS = 30 * 1000    // 30 seconds cooldown
const MAX_ATTEMPTS = 5

function cleanPhone(raw) {
  let num = String(raw || '').split('@')[0].split(':')[0].replace(/\D/g, '')
  if (/^03\d{9}$/.test(num)) num = '92' + num.slice(1)
  return num
}

function resolveRequesterPhone(requesterJid, msg) {
  const k = msg?.key || {}
  for (const cand of [k.participantPn, k.senderPn, k.remoteJidAlt, k.participantAlt, k.participant_pn]) {
    if (cand && !String(cand).endsWith('@lid')) {
      const n = cleanPhone(cand)
      if (n.length >= 10 && n.length <= 15) return { phone: n, jid: `${n}@s.whatsapp.net` }
    }
  }
  const s = String(requesterJid || '')
  if (s.endsWith('@lid')) {
    return { phone: cleanPhone(s), jid: s }
  }
  const n = cleanPhone(s)
  return { phone: n, jid: n ? `${n}@s.whatsapp.net` : '' }
}

function generateCode() {
  return String(crypto.randomInt(100000, 999999))
}

function pruneExpired() {
  const now = Date.now()
  let changed = false
  for (const [k, v] of Object.entries(st.data.pending || {})) {
    if (!v || now > Number(v.expiresAt || 0)) {
      delete st.data.pending[k]
      changed = true
    }
  }
  if (changed) st.save()
}

async function sendVerificationCode(sock, requesterJid, targetNumber = '', msg = null) {
  pruneExpired()
  const reqId = cleanPhone(requesterJid)
  let phone = cleanPhone(targetNumber)
  let targetJid = ''

  if (phone) {
    if (phone.length < 10 || phone.length > 15) {
      return { ok: false, error: 'Sahi WhatsApp number likhein (country code ke sath, e.g. 923XXXXXXXXX).' }
    }
    targetJid = `${phone}@s.whatsapp.net`
  } else {
    const resolved = resolveRequesterPhone(requesterJid, msg)
    phone = resolved.phone
    targetJid = resolved.jid
    if (!targetJid) {
      return { ok: false, error: 'Apna WhatsApp number likhein. Misaal: *.getotp 923XXXXXXXXX*' }
    }
  }

  const prev = st.data.pending[reqId]
  const now = Date.now()
  if (prev && prev.sentAt && (now - prev.sentAt) < COOLDOWN_MS) {
    const waitSec = Math.ceil((COOLDOWN_MS - (now - prev.sentAt)) / 1000)
    return { ok: false, error: `Thora intezar karein! Naya verification code *${waitSec} second* baad request kar sakte hain.` }
  }

  const activeSock = sock || global.sock
  if (!activeSock || typeof activeSock.sendMessage !== 'function') {
    return { ok: false, error: 'Bot is waqt WhatsApp se connected nahi hai.' }
  }

  const code = generateCode()
  const botName = String(global.botname || 'Abdul MD')
  const displayPhone = targetJid.endsWith('@lid') ? 'Your WhatsApp' : `+${phone}`

  const waNotificationText = [
    `🔐 *${code}* — Aap ka ${botName} Verification Code`,
    '',
    '╭───「 📩 *WHATSAPP VERIFICATION CODE* 」───╮',
    `│ 🔑 *OTP Code* : *${code}*`,
    `│ 📱 *Account*  : ${displayPhone}`,
    '│ ⏱️ *Valid For*: 5 Minutes',
    '├──────────────────────────────────────────┤',
    '│ Ye code bot mein enter karein:',
    `│ ▸ *.verifyotp ${code}*`,
    '╰──────────────────────────────────────────╯',
    '_⚠️ Ye verification code kisi aur ke sath share na karein._'
  ].join('\n')

  try {
    await activeSock.sendMessage(targetJid, { text: waNotificationText })
  } catch (err) {
    return { ok: false, error: `WhatsApp par verification code bhejne mein masla aaya: ${err?.message || err}` }
  }

  st.data.pending[reqId] = {
    code,
    phone,
    targetJid,
    sentAt: now,
    expiresAt: now + OTP_TTL_MS,
    attempts: 0
  }
  st.save()

  return { ok: true, phone: displayPhone, expiresInMin: 5 }
}

function verifyCode(requesterJid, inputCode) {
  pruneExpired()
  const reqId = cleanPhone(requesterJid)
  const rec = st.data.pending[reqId]
  if (!rec) {
    return { ok: false, error: 'Koi active verification code nahi mila. Pehle *.getotp* bhej kar naya code request karein.' }
  }

  const cleanInput = String(inputCode || '').replace(/\D/g, '')
  if (!cleanInput) {
    return { ok: false, error: 'Meherbani kar ke 6-digit verification code likhein. Misaal: *.verifyotp 123456*' }
  }

  if (Date.now() > rec.expiresAt) {
    delete st.data.pending[reqId]
    st.save()
    return { ok: false, error: 'Verification code expire ho chuka hai. Dobara *.getotp* se naya code mangwayein.' }
  }

  rec.attempts = (rec.attempts || 0) + 1
  if (rec.code !== cleanInput) {
    if (rec.attempts >= MAX_ATTEMPTS) {
      delete st.data.pending[reqId]
      st.save()
      return { ok: false, error: 'Zyada ghalat koshishon ki wajah se code cancel ho gaya. Dobara *.getotp* karein.' }
    }
    st.save()
    return { ok: false, error: `❌ Ghalat verification code! Baqi koshishein: *${MAX_ATTEMPTS - rec.attempts}*` }
  }

  delete st.data.pending[reqId]
  st.data.verified[reqId] = {
    phone: rec.phone,
    verifiedAt: Date.now()
  }
  st.save()
  return { ok: true, phone: rec.targetJid?.endsWith('@lid') ? 'Your WhatsApp' : `+${rec.phone}` }
}

function isVerified(jid) {
  return !!st.data.verified[cleanPhone(jid)]
}

module.exports = { sendVerificationCode, verifyCode, isVerified, cleanPhone }
