// cr: Abdul MD
// Strictly locked owner detection: ONLY config.OWNER_NUMBER (+ auto-remembered @lid of OWNER_NUMBER)
'use strict'
const crypto = require('crypto')
const config = require('../config')
const { createStore } = require('./store')
const { userOf } = require('./utils')

const PRIMARY_OWNER = config.OWNER_NUMBER
const store = createStore('owners', { ids: [] })
const digits = (x) => config.toDigits(x)

const fixed = () => [PRIMARY_OWNER]
const all = () => [...new Set([PRIMARY_OWNER, ...(Array.isArray(store.data.ids) ? store.data.ids : [])])]

const isOwner = (jid) => {
  if (!jid) return false
  const u = userOf(jid)
  if (!u) return false
  return u === PRIMARY_OWNER || all().includes(u)
}

// Baileys @lid fallback: if message metadata carries OWNER_NUMBER, remember their LID automatically
function isOwnerMsg(msg) {
  const k = msg?.key || {}
  const matched = [k.participantPn, k.senderPn, k.remoteJidAlt, k.participantAlt, k.participant_pn].some((j) => j && isOwner(j))
  if (matched) {
    const rawSender = k.participant || k.remoteJid || ''
    if (String(rawSender).endsWith('@lid')) {
      const lidId = userOf(rawSender)
      if (lidId && !all().includes(lidId)) {
        store.data.ids.push(lidId)
        store.save()
      }
    }
  }
  return matched
}

function add(idOrJid) {
  const id = userOf(String(idOrJid).includes('@') ? idOrJid : config.toJid(digits(idOrJid)))
  if (!id || all().includes(id)) return false
  store.data.ids.push(id)
  store.save()
  return true
}

function remove(idOrJid) {
  const id = userOf(String(idOrJid).includes('@') ? idOrJid : config.toJid(digits(idOrJid)))
  if (fixed().includes(id)) return 'fixed'
  const i = store.data.ids.indexOf(id)
  if (i === -1) return false
  store.data.ids.splice(i, 1)
  store.save()
  return true
}

const claim = { code: null, expires: 0, tries: new Map() }
function newClaimCode(ttlMs = 30 * 60 * 1000) {
  claim.code = crypto.randomBytes(4).toString('hex').toUpperCase()
  claim.expires = Date.now() + ttlMs
  claim.tries.clear()
  return claim.code
}
function tryClaim(jid, input) {
  const who = userOf(jid)
  if (who !== PRIMARY_OWNER && !String(jid || '').endsWith('@lid')) {
    return { error: `Sirf Owner (+${PRIMARY_OWNER}) hi claim kar sakta hai.` }
  }
  const t = (claim.tries.get(who) || []).filter((x) => Date.now() - x < 10 * 60 * 1000)
  if (t.length >= 5) return { error: 'Bohat zyada koshishein. 10 minute intezar karein.' }
  if (!claim.code || Date.now() > claim.expires) return { error: 'Koi active claim code nahi hai.' }
  const a = Buffer.from(String(input || '').trim().toUpperCase())
  const b = Buffer.from(claim.code)
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    t.push(Date.now())
    claim.tries.set(who, t)
    return { error: 'Code ghalat hai.' }
  }
  claim.code = null
  add(jid)
  return { ok: true, id: who }
}

module.exports = { isOwner, isOwnerMsg, add, remove, all, fixed, newClaimCode, tryClaim, store, PRIMARY_OWNER }
