// cr: Abdul MD
// lib/subbot.js — 10 Independent Multi-Device Servers (50 Slots Each = 500 Total)
// Strict per-server auth folders, real connected slot tracking, auto-assignment, backoff reconnects,
// and stale-creds cleanup (direct on-screen pairing only, no WhatsApp notifications).
'use strict'

const fs = require('fs')
const path = require('path')
const pino = require('pino')
const QRCode = require('qrcode')
const config = require('../config.js')
const referral = require('./referral.js')
const forcejoin = require('./forcejoin.js')
const paircode = require('./paircode.js')
const pairverify = require('./pairverify.js')
// Read-only WhatsApp number check using main socket if online (sends zero messages/notifications)
async function checkNumberOnWhatsApp(rawPhone) {
  const digits = config.toDigits(rawPhone)
  if (!digits) return { checked: false, exists: false }
  const lookupSock = (global.sock && global.sock.user) ? global.sock : null
  if (!lookupSock || typeof lookupSock.onWhatsApp !== 'function') {
    return { checked: false, exists: true }
  }
  try {
    const res = await Promise.race([
      lookupSock.onWhatsApp(config.toJid(digits)),
      new Promise((_, rej) => setTimeout(() => rej(new Error('lookup timeout')), 8000))
    ])
    const hit = Array.isArray(res) ? res[0] : res
    if (hit && hit.exists === false) return { checked: true, exists: false }
    return { checked: true, exists: true, jid: hit?.jid || config.toJid(digits) }
  } catch {
    return { checked: false, exists: true }
  }
}
const speedcache = require('./speedcache.js')

const SESSIONS_ROOT = config.resolveDataPath('sessions')
const LEGACY_SUBBOTS_ROOT = path.join(SESSIONS_ROOT, 'subbots')
const silentLogger = pino({ level: 'silent' })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const TOTAL_SERVERS = 10
const MAX_SLOTS_PER_SERVER = 50

// Independent per-server state containers (no shared socket/session Maps across servers)
const servers = new Map()
for (let id = 1; id <= TOTAL_SERVERS; id++) {
  servers.set(id, {
    id,
    name: `Server ${id}`,
    authRoot: path.join(SESSIONS_ROOT, `server_${id}`),
    sessions: new Map(), // ownerId -> sessionEntry
    healthy: true,
    consecutiveFailures: 0,
    lastError: null,
    lastCheckAt: Date.now()
  })
}

function normServerId(raw) {
  const n = parseInt(raw, 10)
  if (isNaN(n) || n < 1) return 1
  return Math.min(TOTAL_SERVERS, n)
}

function getServer(serverId) {
  return servers.get(normServerId(serverId))
}

function countConnected(srv) {
  let n = 0
  for (const entry of srv.sessions.values()) {
    if (!entry.stopped && entry.status === 'connected') n++
  }
  return n
}

function countPending(srv) {
  let n = 0
  for (const entry of srv.sessions.values()) {
    if (!entry.stopped && entry.status !== 'connected') n++
  }
  return n
}

function getServerUsage(serverId) {
  const srv = getServer(serverId)
  const used = countConnected(srv)
  const pending = countPending(srv)
  const full = used >= MAX_SLOTS_PER_SERVER
  const health = full ? 'full' : (srv.healthy ? 'online' : 'degraded')
  return {
    id: srv.id,
    name: srv.name,
    used,
    pending,
    max: MAX_SLOTS_PER_SERVER,
    available: Math.max(0, MAX_SLOTS_PER_SERVER - used),
    full,
    healthy: srv.healthy,
    health,
    lastError: srv.lastError,
    lastCheckAt: srv.lastCheckAt
  }
}

function getServerList() {
  const list = []
  for (let i = 1; i <= TOTAL_SERVERS; i++) {
    list.push(getServerUsage(i))
  }
  return list
}

function findNextAvailableServer(excludeId = null) {
  const list = getServerList()
  // Prefer healthy open servers first, then degraded open servers
  const healthyOpen = list.find((s) => s.id !== excludeId && !s.full && s.healthy)
  if (healthyOpen) return healthyOpen.id
  const anyOpen = list.find((s) => s.id !== excludeId && !s.full)
  return anyOpen ? anyOpen.id : null
}

function findSessionByOwner(ownerId) {
  const id = referral.normId(ownerId)
  for (const srv of servers.values()) {
    const entry = srv.sessions.get(id)
    if (entry) return { srv, entry, id }
  }
  return null
}

function getStatus(ownerId) {
  const hit = findSessionByOwner(ownerId)
  if (!hit) return { status: 'idle' }
  const { entry } = hit
  const linkedPhone = config.toDigits(entry.sock?.user?.id || entry.phone)
  const linkedLid = config.toDigits(entry.sock?.user?.lid || '')
  return {
    status: entry.status,
    phone: linkedPhone || entry.phone,
    serverId: entry.serverId,
    pairingCode: entry.pairingCode || null,
    qrDataUrl: entry.qrDataUrl || null,
    connectedAt: entry.connectedAt || null,
    lastError: entry.lastError || null,
    verified: pairverify.isVerified(linkedPhone || entry.phone, linkedLid),
    verifyUrl: pairverify.getVerifyLink(linkedPhone || entry.phone)
  }
}

function pickSubBrowser(state, Browsers) {
  const web = Browsers.ubuntu ? Browsers.ubuntu('Chrome') : ['Ubuntu', 'Chrome', '22.04.4']
  if (!state?.creds?.registered) return web
  try {
    const platform = String(state.creds.platform || '').toLowerCase()
    if (platform.startsWith('smb') && Browsers.SMB_ANDROID) return Browsers.SMB_ANDROID
    if (typeof Browsers.android === 'function') return Browsers.android('13')
  } catch {}
  return web
}

function clearStaleSessionFilesForPhone(phone) {
  const clean = config.toDigits(phone)
  if (!clean) return
  for (const srv of servers.values()) {
    const dir = path.join(srv.authRoot, clean)
    if (fs.existsSync(dir)) {
      try { fs.rmSync(dir, { recursive: true, force: true }) } catch {}
    }
  }
  const legacyDir = path.join(LEGACY_SUBBOTS_ROOT, clean)
  if (fs.existsSync(legacyDir)) {
    try { fs.rmSync(legacyDir, { recursive: true, force: true }) } catch {}
  }
}

function stopSession(ownerId, reason = '', deleteFiles = true) {
  const hit = findSessionByOwner(ownerId)
  if (!hit) return false
  const { srv, entry, id } = hit
  entry.stopped = true
  clearTimeout(entry.reconnectTimer)
  try { entry.sock?.ev?.removeAllListeners?.() } catch {}
  try { entry.sock?.end?.() } catch {}
  if (deleteFiles && entry.dir && fs.existsSync(entry.dir)) {
    try { fs.rmSync(entry.dir, { recursive: true, force: true }) } catch {}
  }
  srv.sessions.delete(id)
  referral.markDisconnected(id)
  console.log(`[SERVER:S${srv.id}] Stopped session for ${config.maskPhone(entry.phone)} (deleteFiles=${deleteFiles})`)
  return true
}

function markServerSuccess(srv) {
  srv.consecutiveFailures = 0
  srv.healthy = true
  srv.lastError = null
  srv.lastCheckAt = Date.now()
}

function markServerFailure(srv, errMsg) {
  srv.consecutiveFailures = (srv.consecutiveFailures || 0) + 1
  srv.lastError = String(errMsg || 'Unknown error')
  srv.lastCheckAt = Date.now()
  if (srv.consecutiveFailures >= 3) {
    srv.healthy = false
  }
}

async function openSubSocket(srv, ownerId, phone, sessDir, mode, isReconnect = false) {
  const {
    default: makeWASocket,
    useMultiFileAuthState,
    makeCacheableSignalKeyStore,
    DisconnectReason,
    fetchLatestBaileysVersion,
    Browsers
  } = require('@whiskeysockets/baileys')

  const sid = srv.id
  const masked = config.maskPhone(phone)
  fs.mkdirSync(sessDir, { recursive: true })
  try {
    fs.writeFileSync(path.join(sessDir, 'server.json'), JSON.stringify({ serverId: sid, phone, updatedAt: Date.now() }))
  } catch {}

  const { state, saveCreds } = await useMultiFileAuthState(sessDir)

  let version = global.__cachedSubWaVersion
  if (!version) {
    try {
      version = (await Promise.race([
        fetchLatestBaileysVersion(),
        new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 4000))
      ])).version
      global.__cachedSubWaVersion = version
    } catch {}
  }

  const subSock = makeWASocket({
    ...(version ? { version } : {}),
    logger: silentLogger,
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, silentLogger)
    },
    browser: pickSubBrowser(state, Browsers),
    markOnlineOnConnect: false,
    syncFullHistory: false,
    generateHighQualityLinkPreview: false,
    connectTimeoutMs: 45000,
    keepAliveIntervalMs: 25000,
    defaultQueryTimeoutMs: 45000,
    retryRequestDelayMs: 150,
    msgRetryCounterCache: speedcache.msgRetryCounterCache,
    cachedGroupMetadata: async (jid) => speedcache.cachedGroupMetadata(jid),
    getMessage: async (key) => require('./viewonce.js').getStoredWAMessage(key)
  })

  subSock.ev.on('creds.update', saveCreds)

  if (typeof global.__abdulAttachFullBot === 'function') {
    subSock.__abdulSubPhone = phone
    await global.__abdulAttachFullBot(subSock, { isMain: false, subPhone: phone })
  }

  let entry = srv.sessions.get(ownerId)
  if (!entry) {
    entry = {
      sock: subSock,
      phone,
      dir: sessDir,
      serverId: sid,
      status: isReconnect ? 'logging_in' : 'initializing',
      qrDataUrl: null,
      pairingCode: null,
      connectedAt: null,
      retries: 0,
      stopped: false,
      lastError: null,
      reconnectTimer: null
    }
    srv.sessions.set(ownerId, entry)
  } else {
    entry.sock = subSock
    entry.serverId = sid
    if (isReconnect) entry.status = 'logging_in'
  }

  let codeRequested = false
  let resolveInitial = null
  const initialPromise = new Promise((res) => { resolveInitial = res })
  const initialTimeout = setTimeout(() => {
    if (resolveInitial) {
      const msg = 'WhatsApp handshake timed out while requesting pairing code.'
      entry.lastError = msg
      markServerFailure(srv, msg)
      console.log(`[SERVER:S${sid}] target=${masked} reason=TIMEOUT (${msg})`)
      resolveInitial({ ok: false, code: 'TIMEOUT', serverId: sid, error: 'WhatsApp server timed out (no response in 40s). Dobara try karein.' })
      resolveInitial = null
    }
  }, 40000)

  const finishInitial = (payload) => {
    clearTimeout(initialTimeout)
    if (resolveInitial) {
      resolveInitial(payload)
      resolveInitial = null
    }
  }

  const doRequestPairingCode = async () => {
    if (codeRequested || isReconnect || state.creds.registered || entry.stopped) return
    codeRequested = true
    entry.status = 'requesting_code'
    try {
      const { code } = await paircode.requestCode(subSock, phone, (m) => console.log(`[SERVER:S${sid}] target=${masked} ${m}`))
      if (entry.stopped) return
      entry.pairingCode = code
      entry.status = 'waiting_code'
      entry.lastError = null
      markServerSuccess(srv)
      console.log(`[SERVER:S${sid}] target=${masked} Pairing code generated successfully`)

      finishInitial({
        ok: true,
        mode: 'code',
        target: 'sub',
        phone,
        serverId: sid,
        pairingCode: code,
        connectDays: referral.cfg().connectDays
      })
    } catch (err) {
      codeRequested = false
      const reason = err?.message || String(err)
      entry.lastError = reason
      markServerFailure(srv, reason)
      console.log(`[SERVER:S${sid}] target=${masked} reason=PAIR_CODE_ERROR (${reason})`)
      finishInitial({
        ok: false,
        code: err?.code || 'WA_REJECTED',
        serverId: sid,
        error: `Pairing code generate nahi ho saka: ${reason}`
      })
    }
  }

  subSock.ev.on('connection.update', async (upd) => {
    if (entry.stopped) return
    const { connection, lastDisconnect, qr } = upd

    if (qr && !state.creds.registered) {
      try {
        entry.qrDataUrl = await QRCode.toDataURL(qr, { width: 320, margin: 2 })
      } catch {}

      if (mode === 'qr') {
        entry.status = 'waiting_qr'
        markServerSuccess(srv)
        finishInitial({
          ok: true,
          mode: 'qr',
          target: 'sub',
          phone,
          serverId: sid,
          qrDataUrl: entry.qrDataUrl,
          connectDays: referral.cfg().connectDays
        })
      } else if (mode === 'code' && !codeRequested && !isReconnect) {
        await doRequestPairingCode()
      }
    } else if (connection === 'connecting' && mode === 'code' && !state.creds.registered && !codeRequested && !isReconnect) {
      // Fallback trigger if Baileys emits 'connecting' before 'qr' on phone-pairing sockets
      setTimeout(() => { doRequestPairingCode().catch(() => {}) }, 2200)
    }

    if (connection === 'open') {
      entry.status = 'connected'
      entry.qrDataUrl = null
      entry.pairingCode = null
      entry.retries = 0
      entry.lastError = null
      entry.connectedAt = Date.now()
      markServerSuccess(srv)
      referral.markConnected(ownerId)

      const linkedPhone = config.toDigits(subSock.user?.id || phone)
      const linkedLid = config.toDigits(subSock.user?.lid || '')
      if (linkedPhone) {
        entry.phone = linkedPhone
        subSock.__abdulSubPhone = linkedPhone
      }
      const isUserVerified = pairverify.isVerified(linkedPhone || phone, linkedLid)
      const verifyUrl = pairverify.getVerifyLink(linkedPhone || phone)

      console.log(`[SERVER:S${sid}] target=${masked} ✅ Connected (verified=${isUserVerified}, server slots: ${countConnected(srv)}/${MAX_SLOTS_PER_SERVER})`)
      finishInitial({
        ok: true,
        mode,
        target: 'sub',
        phone: linkedPhone || phone,
        serverId: sid,
        alreadyLinked: true,
        verified: isUserVerified,
        verifyUrl,
        connectDays: referral.cfg().connectDays
      })

      // Send pre-use "Verify Your Number" message right after pairing if not verified yet
      if (!isUserVerified) {
        pairverify.sendPairPromptOnce(subSock, linkedPhone || phone, linkedLid, sid).catch(() => {})
      }

      // Auto-follow configured channels & join groups on the newly paired session
      forcejoin.applyToSocket(subSock, { delayMs: 5000, retryDelayMs: 12000 }).catch((e) => {
        console.log(`[SERVER:S${sid}] target=${masked} ForceJoin warning: ${e?.message || e}`)
      })
    }

    if (connection === 'close') {
      const statusCode = lastDisconnect?.error?.output?.statusCode || lastDisconnect?.error?.statusCode
      const reasonMsg = lastDisconnect?.error?.message || `status ${statusCode || 'unknown'}`
      const isLoggedOut = statusCode === DisconnectReason.loggedOut || statusCode === 401
      const isRestartReq = statusCode === DisconnectReason.restartRequired || statusCode === 515
      const isRecoverable = isRestartReq || statusCode === 428 || statusCode === 408 || statusCode === DisconnectReason.connectionLost || statusCode === DisconnectReason.timedOut || statusCode === DisconnectReason.connectionClosed

      console.log(`[SERVER:S${sid}] target=${masked} connection closed (code=${statusCode}, reason=${reasonMsg})`)

      if (isLoggedOut) {
        finishInitial({ ok: false, code: 'LOGGED_OUT', serverId: sid, error: 'Session logout ho gaya (401). Dobara pair karein.' })
        stopSession(ownerId, '', true)
        return
      }

      // If still waiting for initial pairing code & socket closed prematurely, fail this attempt so outer retry loop can cleanly retry
      if (resolveInitial && !state.creds.registered) {
        entry.lastError = reasonMsg
        finishInitial({
          ok: false,
          code: statusCode === 408 ? 'TIMEOUT' : 'CONNECTION_CLOSED',
          serverId: sid,
          error: `WhatsApp connection closed during pairing (${reasonMsg}).`
        })
        stopSession(ownerId, '', true)
        return
      }

      // Silent automated auto-reconnect for registered sessions (never sends disconnect notifications)
      if (!entry.stopped && (state.creds.registered || isRestartReq || isRecoverable)) {
        entry.retries = isRestartReq ? 0 : Math.min((entry.retries || 0) + 1, 20)
        entry.status = 'logging_in'
        entry.lastError = reasonMsg
        const delay = isRestartReq ? 1500 : Math.min(60000, 2000 * Math.pow(1.5, Math.min(entry.retries, 10)))
        console.log(`[SERVER:S${sid}] target=${masked} silent auto-reconnect (attempt=${entry.retries}) in ${Math.round(delay)}ms`)
        try { subSock.ev.removeAllListeners() } catch {}
        try { subSock.end() } catch {}
        clearTimeout(entry.reconnectTimer)
        entry.reconnectTimer = setTimeout(() => {
          if (!entry.stopped) {
            openSubSocket(srv, ownerId, phone, sessDir, mode, true).catch((e) => {
              console.log(`[SERVER:S${sid}] target=${masked} reconnect failed: ${e?.message || e}`)
            })
          }
        }, delay)
      } else {
        entry.lastError = reasonMsg
        markServerFailure(srv, reasonMsg)
        stopSession(ownerId, '', false)
      }
    }
  })

  return initialPromise
}

// Start fresh user pairing with phone sanitization, stale cleanup, auto-server assignment, & automatic retries
async function startConnect(ownerJid, rawPhone, _unusedMainSock, opts = {}) {
  const mode = opts.mode === 'qr' ? 'qr' : 'code'
  let phone = ''

  if (mode === 'code') {
    const v = config.validatePhone(rawPhone || ownerJid)
    if (!v.ok) {
      return { ok: false, code: v.code, error: v.error }
    }
    phone = v.digits

    // Check if number is actually on WhatsApp (only blocks if WhatsApp explicitly confirms exists === false)
    const waCheck = await checkNumberOnWhatsApp(phone)
    if (waCheck.checked && !waCheck.exists) {
      console.log(`[PAIR] target=${config.maskPhone(phone)} rejected reason=NOT_ON_WHATSAPP`)
      return {
        ok: false,
        code: 'NOT_ON_WHATSAPP',
        error: `Ye number (+${phone}) WhatsApp par registered nahi hai. Sahi WhatsApp number check karein.`
      }
    }
  } else {
    phone = config.toDigits(rawPhone || '') || ('qr_' + Date.now())
  }

  const ownerId = referral.normId(config.toJid(phone) || ownerJid)
  const requestedServerId = normServerId(opts.serverId || 1)
  let assignedServerId = requestedServerId
  let reassigned = false

  // Remove any previous/stale active session or leftover unregistered creds for this user
  const existing = findSessionByOwner(ownerId)
  if (existing) {
    stopSession(ownerId, '', true)
  }
  clearStaleSessionFilesForPhone(phone)

  // Auto-assign next open healthy server if requested server is full or unhealthy
  const reqUsage = getServerUsage(requestedServerId)
  if (reqUsage.full || !reqUsage.healthy) {
    const nextId = findNextAvailableServer(requestedServerId)
    if (!nextId) {
      return {
        ok: false,
        code: 'SERVER_BUSY',
        error: `Tamam ${TOTAL_SERVERS} servers (${TOTAL_SERVERS * MAX_SLOTS_PER_SERVER} slots) is waqt full hain. Thori der baad dobara try karein.`
      }
    }
    assignedServerId = nextId
    reassigned = true
    console.log(`[PAIR] Server ${requestedServerId} (${reqUsage.health}) auto-reassigned to Server ${assignedServerId} for ${config.maskPhone(phone)}`)
  }

  // Up to 2 automatic retries with backoff (can even fail over to another open server on retry!)
  const MAX_PAIR_ATTEMPTS = 2
  let lastResult = null

  for (let attempt = 1; attempt <= MAX_PAIR_ATTEMPTS; attempt++) {
    const srv = getServer(assignedServerId)
    const sessDir = path.join(srv.authRoot, phone)
    if (fs.existsSync(sessDir)) {
      try { fs.rmSync(sessDir, { recursive: true, force: true }) } catch {}
    }

    console.log(`[SERVER:S${srv.id}] target=${config.maskPhone(phone)} starting pairing (mode=${mode}, attempt=${attempt}/${MAX_PAIR_ATTEMPTS})`)
    const res = await openSubSocket(srv, ownerId, phone, sessDir, mode, false)
    if (res && res.ok) {
      return {
        ...res,
        requestedServerId,
        assignedServerId: srv.id,
        serverId: srv.id,
        reassigned
      }
    }

    lastResult = res
    // Clean up failed attempt
    stopSession(ownerId, '', true)
    clearStaleSessionFilesForPhone(phone)

    if (attempt < MAX_PAIR_ATTEMPTS) {
      const failoverId = findNextAvailableServer(assignedServerId)
      if (failoverId) {
        assignedServerId = failoverId
        reassigned = assignedServerId !== requestedServerId
      }
      await sleep(1500 * attempt)
    }
  }

  return lastResult || {
    ok: false,
    code: 'TIMEOUT',
    serverId: assignedServerId,
    error: 'WhatsApp server se pairing code hasil nahi ho saka. Thori der baad dobara try karein.'
  }
}

// Restore all persisted registered sessions across Servers 1..10 (plus migrate any legacy subbots folder)
let _restoringAll = false
let _lastRestoreAt = 0
function restoreAll() {
  const now = Date.now()
  if (_restoringAll || (now - _lastRestoreAt) < 10000) return
  _restoringAll = true
  _lastRestoreAt = now
  try {
    fs.mkdirSync(SESSIONS_ROOT, { recursive: true })

    // 1. Restore from per-server folders: sessions/server_1 .. sessions/server_10
    for (const srv of servers.values()) {
      if (!fs.existsSync(srv.authRoot)) continue
      const dirs = fs.readdirSync(srv.authRoot)
      for (const d of dirs) {
        const full = path.join(srv.authRoot, d)
        if (!fs.statSync(full).isDirectory()) continue
        const credsFile = path.join(full, 'creds.json')
        if (!fs.existsSync(credsFile)) {
          // Clean stale unregistered folder on startup
          try { fs.rmSync(full, { recursive: true, force: true }) } catch {}
          continue
        }
        try {
          const creds = JSON.parse(fs.readFileSync(credsFile, 'utf8'))
          if (!creds.registered) {
            try { fs.rmSync(full, { recursive: true, force: true }) } catch {}
            continue
          }
          const phone = config.toDigits(d)
          if (!phone) continue
          const ownerId = referral.normId(config.toJid(phone))
          if (findSessionByOwner(ownerId)) continue
          console.log(`[SERVER:S${srv.id}] Auto-restoring session: ${config.maskPhone(phone)}`)
          openSubSocket(srv, ownerId, phone, full, 'code', true).catch(() => {})
        } catch {}
      }
    }

    // 2. Migrate any legacy sessions/subbots/<phone> into their respective server_<id>/<phone>
    if (fs.existsSync(LEGACY_SUBBOTS_ROOT)) {
      for (const d of fs.readdirSync(LEGACY_SUBBOTS_ROOT)) {
        const full = path.join(LEGACY_SUBBOTS_ROOT, d)
        const credsFile = path.join(full, 'creds.json')
        if (!fs.existsSync(credsFile)) continue
        try {
          const creds = JSON.parse(fs.readFileSync(credsFile, 'utf8'))
          if (!creds.registered) continue
          const phone = config.toDigits(d)
          if (!phone) continue
          let sid = 1
          try {
            const sm = JSON.parse(fs.readFileSync(path.join(full, 'server.json'), 'utf8'))
            sid = normServerId(sm.serverId)
          } catch {}
          const srv = getServer(sid)
          const dest = path.join(srv.authRoot, phone)
          fs.mkdirSync(srv.authRoot, { recursive: true })
          if (!fs.existsSync(dest)) {
            fs.renameSync(full, dest)
          }
          const ownerId = referral.normId(config.toJid(phone))
          if (!findSessionByOwner(ownerId)) {
            console.log(`[SERVER:S${srv.id}] Restoring migrated session: ${config.maskPhone(phone)}`)
            openSubSocket(srv, ownerId, phone, dest, 'code', true).catch(() => {})
          }
        } catch {}
      }
    }
  } catch (e) {
    console.log('[SUBBOT] restoreAll warning:', e?.message || e)
  } finally {
    _restoringAll = false
  }
}

// Periodic server health refresh (recovers degraded servers after cooldown)
setInterval(() => {
  const now = Date.now()
  for (const srv of servers.values()) {
    if (!srv.healthy && (now - srv.lastCheckAt) > 2 * 60 * 1000) {
      srv.healthy = true
      srv.consecutiveFailures = 0
      srv.lastCheckAt = now
    }
  }
}, 60 * 1000).unref()

function activeCount() {
  let n = 0
  for (const srv of servers.values()) n += countConnected(srv)
  return n
}

function sweepExpired() {
  referral.sweepValidations(global.sock)
}

module.exports = {
  TOTAL_SERVERS,
  MAX_SLOTS_PER_SERVER,
  SESSIONS_ROOT,
  getServerList,
  getServerUsage,
  findNextAvailableServer,
  startConnect,
  stopSession,
  getStatus,
  activeCount,
  sweepExpired,
  restoreAll,
  servers
}
