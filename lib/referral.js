// cr: Abdul MD
// lib/referral.js — Verified 2-Day Connected Referral System (Min 5 Valid Refs = Premium)
'use strict'

const crypto = require('crypto')
const st = require('./jstore.js').open('referrals', {
  config: {
    enabled: true,
    minRefs: 5,        // Premium ke liye kam az kam 5 valid referrals
    connectDays: 2,    // Referred user 2 din (48 ghante) nahi connected rahe tab valid hoga
    premDays: 30       // 5 valid referrals poore hone par 30 din ka Premium
  },
  users: {},
  codes: {}
})
const premx = require('./premx.js')
const { userOf } = require('./utils.js')

const DAY = 86400000
const HOUR = 3600000

function cfg() {
  if (!st.data.config) {
    st.data.config = { enabled: true, minRefs: 5, connectDays: 2, premDays: 30 }
    st.save()
  }
  return st.data.config
}

function setCfg(patch = {}) {
  const c = cfg()
  if (typeof patch.enabled === 'boolean') c.enabled = patch.enabled
  if (patch.minRefs !== undefined) c.minRefs = Math.max(1, parseInt(patch.minRefs, 10) || 5)
  if (patch.connectDays !== undefined) c.connectDays = Math.max(0.1, parseFloat(patch.connectDays) || 2)
  if (patch.premDays !== undefined) c.premDays = Math.max(1, parseInt(patch.premDays, 10) || 30)
  st.save()
  return c
}

function normId(jid) {
  const s = String(jid || '')
  return userOf(s.includes('@') ? s : `${s.replace(/\D/g, '')}@s.whatsapp.net`)
}

function toJid(id) {
  const s = String(id || '').trim()
  if (!s) return ''
  return s.includes('@') ? s : `${s.replace(/\D/g, '')}@s.whatsapp.net`
}

// Auto-heal codes index on startup if any user exists without a codes map entry
try {
  st.data.codes = st.data.codes || {}
  for (const [uid, u] of Object.entries(st.data.users || {})) {
    if (u && u.code && !st.data.codes[u.code]) st.data.codes[u.code] = uid
  }
} catch {}

function ensureUser(jid) {
  const id = normId(jid)
  if (!st.data.users[id]) {
    let code = ''
    for (let i = 0; i < 10; i++) {
      const cand = 'ABDUL-' + crypto.randomBytes(3).toString('hex').toUpperCase()
      if (!st.data.codes[cand]) { code = cand; break }
    }
    st.data.users[id] = {
      code,
      referredBy: null,
      validRefs: [],     // Users who stayed connected >= connectDays
      pendingRefs: {},   // { [childId]: { redeemedAt, connectedAt, status: 'pending'|'connected'|'disconnected' } }
      premClaimedAt: 0,
      createdAt: Date.now()
    }
    st.data.codes = st.data.codes || {}
    st.data.codes[code] = id
    st.save()
  }
  const u = st.data.users[id]
  // Migrate old schema if present
  if (!Array.isArray(u.validRefs)) u.validRefs = []
  if (!u.pendingRefs || typeof u.pendingRefs !== 'object') u.pendingRefs = {}
  if (u.code && (!st.data.codes || !st.data.codes[u.code])) { st.data.codes = st.data.codes || {}; st.data.codes[u.code] = id; st.save() }
  return { id, user: u }
}

function fmtLeft(ms) {
  if (ms === Infinity) return 'Unlimited (Owner)'
  if (!ms || ms <= 0) return 'Mukammal ✅'
  const d = Math.floor(ms / DAY)
  const h = Math.floor((ms % DAY) / HOUR)
  const m = Math.floor((ms % HOUR) / 60000)
  return [d && `${d} din`, h && `${h} ghante`, !d && `${m} min`].filter(Boolean).join(' ') || '<1 min'
}

function redeem(newUserJid, rawCode) {
  const c = cfg()
  if (!c.enabled) return { ok: false, error: 'Referral system abhi owner ki taraf se band hai.' }

  const code = String(rawCode || '').trim().toUpperCase()
  if (!code) return { ok: false, error: 'Referral code likhein. Misaal: .redeem ABDUL-1A2B3C' }

  const referrerId = st.data.codes[code]
  if (!referrerId) return { ok: false, error: 'Ye referral code ghalat hai ya maujood nahi hai.' }

  const { id: newId, user: newUser } = ensureUser(newUserJid)
  if (referrerId === newId) return { ok: false, error: 'Aap apna khud ka referral code istemal nahi kar sakte!' }
  if (newUser.referredBy) return { ok: false, error: 'Aap pehle hi ek referral code istemal kar chuke hain.' }

  const { user: refUser } = ensureUser(referrerId)
  if (refUser.validRefs.includes(newId) || refUser.pendingRefs[newId]) {
    return { ok: false, error: 'Ye referral pehle se register hai.' }
  }

  newUser.referredBy = referrerId
  refUser.pendingRefs[newId] = {
    redeemedAt: Date.now(),
    connectedAt: null,
    status: 'pending'
  }
  st.save()

  return {
    ok: true,
    referrerId,
    newId,
    code,
    connectDays: c.connectDays,
    minRefs: c.minRefs
  }
}

// Called when a user connects their WhatsApp via .connectwa
function markConnected(userJid) {
  const id = normId(userJid)
  const { user } = ensureUser(id)
  if (!user.referredBy) return
  const { user: refUser } = ensureUser(user.referredBy)
  if (refUser.validRefs.includes(id)) return
  if (!refUser.pendingRefs[id]) {
    refUser.pendingRefs[id] = { redeemedAt: Date.now(), connectedAt: Date.now(), status: 'connected' }
  } else {
    refUser.pendingRefs[id].connectedAt = refUser.pendingRefs[id].connectedAt || Date.now()
    refUser.pendingRefs[id].status = 'connected'
  }
  st.save()
}

// Called if a user disconnects/logs out BEFORE completing 2 days
function markDisconnected(userJid) {
  const id = normId(userJid)
  const { user } = ensureUser(id)
  if (!user.referredBy) return
  const { user: refUser } = ensureUser(user.referredBy)
  const p = refUser.pendingRefs[id]
  if (!p) return
  // Check if they already completed 2 days before disconnecting
  const needMs = cfg().connectDays * DAY
  if (p.connectedAt && (Date.now() - p.connectedAt) >= needMs) {
    validateSingle(user.referredBy, id)
    return
  }
  p.connectedAt = null
  p.status = 'disconnected'
  st.save()
}

// Promote a pending referral to VALID and auto-unlock Premium if >= minRefs
function validateSingle(referrerId, childId, sock) {
  const c = cfg()
  const { user: refUser } = ensureUser(referrerId)
  if (refUser.validRefs.includes(childId)) return false
  delete refUser.pendingRefs[childId]
  refUser.validRefs.push(childId)

  let unlockedPremium = false
  if (refUser.validRefs.length >= c.minRefs) {
    const premLeft = premx.left(referrerId) || 0
    if (premLeft <= 0) {
      premx.give(referrerId, c.premDays)
      refUser.premClaimedAt = Date.now()
      unlockedPremium = true
    }
  }
  st.save()

  const notify = sock || global.sock
  if (notify) {
    const validCnt = refUser.validRefs.length
    const msgTxt = unlockedPremium
      ? [
          '╭───「 👑 *PREMIUM UNLOCK HO GAYA!* 」───╮',
          `│ Mubarak ho! Aap ke *${validCnt}/${c.minRefs}* valid referrals poore ho gaye!`,
          `│ 💎 Aap ko *${c.premDays} Din* ka Premium Access mil gaya hai!`,
          '╰────────────────────────────────────────╯'
        ].join('\n')
      : [
          '╭───「 ✅ *REFERRAL VALID HO GAYA!* 」───╮',
          `│ Aap ke refer kiye hue user (+${childId.split('@')[0]}) ne *${c.connectDays} din* connected rehne ki shart poori kar li!`,
          `│ 📊 *Valid Referrals:* ${validCnt} / ${c.minRefs}`,
          `│ _Premium ke liye mazeed ${Math.max(0, c.minRefs - validCnt)} valid referrals baqi hain._`,
          '╰────────────────────────────────────────╯'
        ].join('\n')
    notify.sendMessage(toJid(referrerId), { text: msgTxt }).catch(() => {})
  }
  return true
}

// Sweeper: check all pending connected referrals; promote those >= connectDays
let _lastSweepAt = 0
function sweepValidations(sock, force = false) {
  const nowTs = Date.now()
  if (!force && (nowTs - _lastSweepAt) < 30000) return 0
  _lastSweepAt = nowTs
  const c = cfg()
  const needMs = c.connectDays * DAY
  const now = Date.now()
  let validated = 0
  for (const [refId, u] of Object.entries(st.data.users || {})) {
    if (!u.pendingRefs) continue
    for (const [childId, p] of Object.entries(u.pendingRefs)) {
      if (p.status === 'connected' && p.connectedAt && (now - p.connectedAt) >= needMs) {
        if (validateSingle(refId, childId, sock)) validated++
      }
    }
  }
  return validated
}

function manualApprove(childJid, sock) {
  const childId = normId(childJid)
  const { user: child } = ensureUser(childId)
  if (!child.referredBy) return { ok: false, error: 'Ye user kisi ke referral se register nahi hai.' }
  const ok = validateSingle(child.referredBy, childId, sock)
  if (!ok) return { ok: false, error: 'Ye referral pehle se valid hai.' }
  return { ok: true, referrerId: child.referredBy, childId }
}

function resetUser(jid) {
  const id = normId(jid)
  const u = st.data.users[id]
  if (!u) return false
  u.validRefs = []
  u.pendingRefs = {}
  u.referredBy = null
  u.premClaimedAt = 0
  st.save()
  return true
}

function getInfo(jid) {
  sweepValidations()
  const c = cfg()
  const { id, user } = ensureUser(jid)
  let ownerFlag = false
  try { ownerFlag = require('./owners.js').isOwner(id) } catch {}
  const premLeft = ownerFlag ? Infinity : (premx.left(id) || 0)
  const validCount = user.validRefs.length
  const pendingList = Object.entries(user.pendingRefs || {}).map(([cid, p]) => {
    const needMs = c.connectDays * DAY
    const elapsed = p.connectedAt ? (Date.now() - p.connectedAt) : 0
    const leftMs = p.status === 'connected' ? Math.max(0, needMs - elapsed) : needMs
    return { id: cid, status: p.status, leftMs }
  })
  return {
    id,
    code: user.code,
    referredBy: user.referredBy,
    validCount,
    minRefs: c.minRefs,
    connectDays: c.connectDays,
    premDays: c.premDays,
    pendingList,
    pendingCount: pendingList.length,
    premLeft,
    isPremium: ownerFlag || premLeft > 0,
    remainingForPrem: ownerFlag ? 0 : Math.max(0, c.minRefs - validCount)
  }
}

function leaderboard(limit = 10) {
  sweepValidations()
  return Object.entries(st.data.users || {})
    .map(([id, u]) => ({ id, valid: (u.validRefs || []).length, pending: Object.keys(u.pendingRefs || {}).length }))
    .filter((x) => x.valid > 0)
    .sort((a, b) => b.valid - a.valid)
    .slice(0, limit)
}

module.exports = {
  cfg,
  setCfg,
  normId,
  toJid,
  ensureUser,
  getInfo,
  redeem,
  markConnected,
  markDisconnected,
  sweepValidations,
  manualApprove,
  resetUser,
  leaderboard,
  fmtLeft,
  st
}
