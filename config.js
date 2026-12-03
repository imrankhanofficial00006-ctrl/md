// cr: Abdul MD
// config.js — Unified configuration & strict owner number helpers (OWNER_NUMBER)
'use strict'

const path = require('path')
require('./lib/polyfill')
require('./settings')
require('./lib/integrity').check()

const g = global
if (typeof g.wait === 'undefined') g.wait = '⏳ _Thora intezar karein..._'
if (typeof g.eror === 'undefined') g.eror = '🚩 Koi error aa gaya hai, meherbani kar ke baad mein dobara koshish karein.'
if (typeof g.wm === 'undefined') g.wm = String(g.botname || 'Abdul MD')

// Normalize any phone string (strips spaces, +, dashes, brackets, JID suffixes) -> digits only
function toDigits(raw) {
  let d = String(raw || '').split('@')[0].split(':')[0].replace(/\D/g, '')
  // Auto-normalize Pakistani local mobile format (03xxxxxxxxx -> 923xxxxxxxxx)
  if (/^03\d{9}$/.test(d)) d = '92' + d.slice(1)
  return d
}

// Strict phone validation for pairing (10-15 digits, valid country code)
function validatePhone(raw) {
  const digits = toDigits(raw)
  if (!digits) return { ok: false, code: 'INVALID_NUMBER', error: 'WhatsApp number khali hai. Country code ke sath number daalein (e.g. 923XXXXXXXXX).' }
  if (digits.startsWith('0')) return { ok: false, code: 'INVALID_NUMBER', error: 'Country code zaroori hai (0 ke bajaye country code lagayein, e.g. 923XXXXXXXXX).' }
  if (digits.length < 10 || digits.length > 15) {
    return { ok: false, code: 'INVALID_NUMBER', error: `Invalid WhatsApp number length (${digits.length} digits). 10 se 15 digits ka number country code ke sath daalein.` }
  }
  return { ok: true, digits, jid: toJid(digits) }
}

// Single JID builder helper
function toJid(raw) {
  const d = toDigits(raw)
  return d ? `${d}@s.whatsapp.net` : ''
}

// Mask phone for safe server logs (e.g. 92355****588)
function maskPhone(raw) {
  const d = toDigits(raw)
  if (!d) return 'unknown'
  if (d.length <= 6) return d.slice(0, 2) + '****'
  return d.slice(0, 5) + '****' + d.slice(-3)
}

// Persistent Railway Volume data directory helper
const ROOT_DIR = __dirname
const DATA_DIR = String(process.env.DATA_DIR || g.DATA_DIR || '').trim()
function resolveDataPath(...parts) {
  return DATA_DIR ? path.join(DATA_DIR, ...parts) : path.join(ROOT_DIR, ...parts)
}

const OWNER_NUMBER = toDigits(process.env.OWNER_NUMBER || g.OWNER_NUMBER || g.ownernumber || '923554604588')
const OWNER_JID = toJid(OWNER_NUMBER)

// Keep global.ownernumber & global.owner strictly synced with OWNER_NUMBER
g.OWNER_NUMBER = OWNER_NUMBER
g.ownernumber = OWNER_NUMBER

const botName = String(g.botname || 'Abdul MD')
const ownerName = String(g.ownername || botName)
const owners = [...new Set([OWNER_NUMBER, ...[].concat(g.owner || []).map(toDigits)].filter(Boolean))]
Object.defineProperty(g, 'owner', { value: owners, writable: false, configurable: false, enumerable: true })

const defaults = {
  error: { fitur: '❌ Is *Feature* mein koi *Error* aa gaya hai. Meherbani kar ke thori der baad dobara try karein.' },
  only: {
    group: '⚠️ Ye *Feature* sirf *Group* mein istemal ho sakta hai.',
    owner: '🔒 Ye *Command* sirf *Owner* ke liye hai.',
    admin: '🛡️ Ye *Command* sirf *Group Admin* ke liye hai.',
    badmin: '⚠️ Pehle *Bot* ko *Group Admin* banayein.'
  }
}
const mess = {
  error: { ...defaults.error, ...(g.mess?.error || {}) },
  only: { ...defaults.only, ...(g.mess?.only || {}) }
}

module.exports = {
  get botName() { return String(global.botname || botName || 'Abdul MD') },
  ownerName,
  OWNER_NUMBER,
  OWNER_JID,
  ownerNumber: OWNER_NUMBER,
  ownerNumbers: owners,
  toDigits,
  normalizePhone: toDigits,
  validatePhone,
  toJid,
  maskPhone,
  DATA_DIR,
  resolveDataPath,
  prefix: g.prefix || '.',
  sessionDir: g.sessionName || 'session',
  stickerPack: g.packname || g.botname || 'Abdul MD',
  stickerAuthor: String(g.author || 'Abdul MD').replace(/\s+/g, ' ').trim(),

  menuMedia: g.thumbnailvid || g.menuMedia || '',
  menuAudio: g.music || '',
  footer: g.footer || '',
  richMode: g.richMode !== false,
  richHints: g.richHints !== false,
  newsletter: { jid: g.channel || '', name: g.channeln || '' },

  downloader: g.downloader || {},
  antilink: g.antilink || { maxWarn: 3 },
  warnLimit: g.warnLimit ?? 3,
  ai: g.ai || {},
  weather: g.weather || { name: 'Lahore, Pakistan', lat: 31.5204, lon: 74.3587 },

  links: {
    wa: OWNER_NUMBER ? `wa.me/${OWNER_NUMBER}` : '',
    tg: g.tele ? `t.me/${String(g.tele).replace(/^@/, '')}` : '',
    ig: g.ig ? `instagram.com/${String(g.ig).replace(/^@/, '')}` : '',
    channel: g.saluran || '',
    group: g.wagc || ''
  },
  mess
}
