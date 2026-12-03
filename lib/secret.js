// cr: Abdul MD
// lib/secret.js — enkripsi/dekripsi score khufiya (API key) settings.js mein. AES-256-GCM, format: enc:v1:<iv>:<tag>:<data> (base64url)
// Passphrase taken se env HM_SECRET. Agar env khali, istemal hota hai passphrase default (Sirf menyamarkan; kaun pun jo ke paas hai kodenya sakta hai open kar raha hai).
// Sab se Safe: set HM_SECRET mein Environment/Startup panel (nahi shamil hon zip), phir enkripsi kuncinya ke sath: node scripts/encrypt-key.js <key>
'use strict'
const crypto = require('crypto')

const FALLBACK = 'haimiya-md-v1-fallback-passphrase'
const keyOf = () => crypto.scryptSync(process.env.HM_SECRET || FALLBACK, 'haimiya-md-salt', 32)
const b64 = (b) => Buffer.from(b).toString('base64url')

function encrypt(plain) {
  const iv = crypto.randomBytes(12)
  const c = crypto.createCipheriv('aes-256-gcm', keyOf(), iv)
  const data = Buffer.concat([c.update(String(plain), 'utf8'), c.final()])
  return `enc:v1:${b64(iv)}:${b64(c.getAuthTag())}:${b64(data)}`
}

// score baghair awalan "enc:v1:" returned kya maujoodgi; nakaam dekripsi -> '' (feature reply kar raha hai "zaroorat hai apikey", bot nahi crash)
function decrypt(value) {
  const s = String(value || '')
  if (!s.startsWith('enc:v1:')) return s
  try {
    const [, , iv, tag, data] = s.split(':')
    const d = crypto.createDecipheriv('aes-256-gcm', keyOf(), Buffer.from(iv, 'base64url'))
    d.setAuthTag(Buffer.from(tag, 'base64url'))
    return Buffer.concat([d.update(Buffer.from(data, 'base64url')), d.final()]).toString('utf8')
  } catch {
    console.log('[SECRET] nakaam dekripsi (HM_SECRET ghalat?)')
    return ''
  }
}

module.exports = { encrypt, decrypt }
