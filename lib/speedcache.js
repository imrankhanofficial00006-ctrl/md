// cr: Abdul MD
// lib/speedcache.js — High-Speed Caching & HTTP Keep-Alive Engine for Ultra-Fast Bot Responses & Downloads
'use strict'

const http = require('http')
const https = require('https')
const NodeCache = require('node-cache')

// 1. Global Keep-Alive Agents (reuses TCP + TLS connections across all axios requests)
const httpAgent = new http.Agent({ keepAlive: true, keepAliveMsecs: 15000, maxSockets: 64, maxFreeSockets: 16 })
const httpsAgent = new https.Agent({ keepAlive: true, keepAliveMsecs: 15000, maxSockets: 64, maxFreeSockets: 16 })

let installed = false
function installNetworkTuning() {
  if (installed) return
  installed = true
  try { require('dns').setDefaultResultOrder('ipv4first') } catch {}
  try {
    const axios = require('axios')
    axios.defaults.httpAgent = httpAgent
    axios.defaults.httpsAgent = httpsAgent
    if (!axios.defaults.timeout || axios.defaults.timeout > 25000) {
      axios.defaults.timeout = 20000
    }
  } catch {}
}

// 2. Baileys Group Metadata Cache (5-minute TTL, zero object cloning overhead)
const groupCache = new NodeCache({ stdTTL: 300, checkperiod: 60, useClones: false, maxKeys: 1000 })
const inflightGroup = new Map()

async function getGroupMetadata(sock, jid) {
  if (!jid) return undefined
  const cached = groupCache.get(jid)
  if (cached) return cached
  if (!sock || typeof sock.groupMetadata !== 'function') return undefined

  if (inflightGroup.has(jid)) return inflightGroup.get(jid)
  const p = Promise.resolve(sock.groupMetadata(jid))
    .then((meta) => {
      if (meta) groupCache.set(jid, meta)
      return meta
    })
    .finally(() => inflightGroup.delete(jid))
  inflightGroup.set(jid, p)
  return p
}

function cachedGroupMetadata(jid) {
  return groupCache.get(jid)
}

function invalidateGroup(jid) {
  if (jid) groupCache.del(jid)
}

function bindGroupEvents(sock) {
  if (!sock || !sock.ev || sock.__speedGroupBound) return
  sock.__speedGroupBound = true
  sock.ev.on('groups.update', (updates) => {
    for (const u of updates || []) {
      if (!u?.id) continue
      const prev = groupCache.get(u.id)
      if (prev) groupCache.set(u.id, { ...prev, ...u })
      else invalidateGroup(u.id)
    }
  })
  sock.ev.on('group-participants.update', (ev) => {
    if (ev?.id) invalidateGroup(ev.id)
  })
}

// 3. Baileys Message Retry Counter Cache (prevents slow decryption retry stalls)
const msgRetryCounterCache = new NodeCache({ stdTTL: 300, checkperiod: 60, useClones: false, maxKeys: 5000 })

// 4. Short-lived Search & Resolver Cache (10-min TTL for instant repeated queries)
const searchCache = new NodeCache({ stdTTL: 600, checkperiod: 120, useClones: false, maxKeys: 500 })

module.exports = {
  installNetworkTuning,
  httpAgent,
  httpsAgent,
  groupCache,
  getGroupMetadata,
  cachedGroupMetadata,
  invalidateGroup,
  bindGroupEvents,
  msgRetryCounterCache,
  searchCache
}
