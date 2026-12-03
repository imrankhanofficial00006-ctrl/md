// cr: Abdul MD
// lib/channelreact.js — Unified WhatsApp Channel React Engine
// Combines:
//   1) Multi-Session Native WhatsApp Swarm React (Main Bot + ALL connected Sub-Bots across Servers 1-10, different emoji per account)
//   2) External Free/VIP Channel React APIs (reactionwa.online + api-faa.my.id + api-cloud.my.id)
//   3) 2,000+ Diverse-Emoji Boost API / SMM Panel integration (Railway ENV: RCH_BOOST_URL, RCH_BOOST_KEY, RCH_BOOST_SERVICE, or RCHV2_URL/KEY)
'use strict'

const fs = require('fs')
const path = require('path')
const axios = require('axios')
const config = require('../config.js')
const channels = require('./channels.js')
const { decrypt } = require('./secret.js')

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36'
const MIN_BOOST_COUNT = 2000
const MAX_BOOST_COUNT = 50000

// 32 diverse popular emojis used when rotating reactions across accounts / boost orders
const DEFAULT_EMOJI_POOL = [
  '🔥', '❤️', '👍', '😍', '🤩', '⚡', '💯', '👑',
  '🚀', '🎉', '✨', '💎', '😎', '🥳', '🙌', '💥',
  '🌟', '❤️‍🔥', '👏', '💪', '🫶', '🤍', '🥰', '😁',
  '👌', '🎊', '🏆', '💫', '🌸', '🦋', '🎯', '✅'
]

const LINK_RE = /(?:https?:\/\/)?(?:www\.)?whatsapp\.com\/channel\/([A-Za-z0-9_-]+)\/(\d+)/i
const EMOJI_RE = /\p{Extended_Pictographic}(?:\uFE0F|\uFE0E|\u200D\p{Extended_Pictographic})*/gu

// External free/VIP reactionwa key rotation state (stored in persistent DATA_DIR if configured)
const RCH_API_ENDPOINT = 'https://apiv2.reactionwa.online/api/v2/react'
const RCH_FIREBASE_API_KEY = 'AIzaSyDNbAlgLycK0oRO8I9ja3mPnIccZkOz0M0'
const RCH_RTDB_URL = 'https://autoreactberry-default-rtdb.asia-southeast1.firebasedatabase.app/api_keys.json'
const STATE_DIR = typeof config.resolveDataPath === 'function'
  ? config.resolveDataPath('database')
  : path.join(__dirname, '..', 'database')
const STATE_FILE = path.join(STATE_DIR, 'rch_vip_state.json')

const RCH_DEFAULT_KEYS = [
  { name: 'VIP-G3FA579P', apiKey: 'BERRY-RCH-s488dmV/Im9CYK9RksIKzHB+PKpqxaGBeDje9boybZoMiEoWLc1EmGG2TA9yTgBOCa9RT56a35exUMwqJG06QTO39LJvF7IWZCVq3FKzME50TUNgJH4=', domain: 'https://berrymodapk.com' },
  { name: 'VIP-VIP-D68J', apiKey: 'BERRY-RCH-UF0CX6Lc+ncL7W/kQldo2v+uKbXtjyqhRg6z/u/GJaoL41jILpCerrfSFQBGLSZnNqHvFrIJ5bnOnDTd2K102CgMulKWZfxGbeo/Fmf9Pi4w2mySyBf5dLAnaw==', domain: 'https://reactv2.zfile.web.id' },
  { name: 'VIP-D68JICP0', apiKey: 'BERRY-RCH-Eu3fhllDTNViiwl8dFcVKfMnJUzSt/UFLTftJ/sZJgPy/nCC3Y7JO+83gJLLhicfp+SEEhfruPHhIE3vJrr0oU5mhEfpa2GcBcC4A/GV9VaInumRoLsmSLjBskNQyVE=', domain: 'https://api.rech.v2.zfile.web.id' },
  { name: 'VIP-H9PQGDBA', apiKey: '5XJr5CoEvcwn6Akmx4TvQPV+ybnaa7VAn8OUYdociEXLS2l06kPypNMFhz5eMExSxrq+/mHz8sOu/5k44dEB016L/QJ3QZpPuYbDiSdpxlVTOR6a14P295M8lQrmMrj0YLJmmne1sQ+1YGhCKSg=', domain: 'https://anzzmodsofficial.edgeone.dev/reaction/wa' },
  { name: 'VIP-SYNOZG8C', apiKey: 'EmCRdHArrxyMxWgwZVbukIcXOFGgz05PleSnm/5E6lP/MNb9rI4R/fqR5ALvCRhe3Q0NmDMw7lBXprFV3w8jen1M', domain: 'https://reactionwa.online' }
]

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function parsePostUrl(input) {
  const m = String(input || '').match(LINK_RE)
  if (!m) return null
  return {
    code: m[1],
    serverId: m[2],
    url: `https://whatsapp.com/channel/${m[1]}/${m[2]}`
  }
}

function extractEmojis(rawText) {
  const found = String(rawText || '').match(EMOJI_RE) || []
  const unique = [...new Set(found.map((e) => e.trim()).filter(Boolean))]
  return unique
}

// Build a shuffled diverse emoji list (user emojis first, topped up with diverse pool)
function buildEmojiPool(userEmojis = []) {
  const base = [...userEmojis]
  const rest = DEFAULT_EMOJI_POOL.filter((e) => !base.includes(e))
  // Fisher-Yates shuffle on remaining pool for varied reactions each run
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[rest[i], rest[j]] = [rest[j], rest[i]]
  }
  return [...base, ...rest]
}

function parseTargetCount(rawRest) {
  const s = String(rawRest || '')
  // Match tokens like 2000, 2k, 2.5k, 5000
  const m = s.match(/\b(\d+(?:\.\d+)?)\s*(k)?\b/i)
  if (!m) return MIN_BOOST_COUNT
  let n = parseFloat(m[1])
  if (m[2]) n *= 1000
  n = Math.round(n)
  if (!Number.isFinite(n) || n < MIN_BOOST_COUNT) return MIN_BOOST_COUNT
  return Math.min(MAX_BOOST_COUNT, n)
}

// Collect all active unique WhatsApp sockets (Main Bot + all connected paired Sub-Bots across Servers 1..10)
function collectConnectedSockets(primarySock) {
  const byNum = new Map()
  const addSock = (s, label) => {
    if (!s || !s.user || typeof s.newsletterReactMessage !== 'function') return
    const id = config.toDigits(s.user.id || s.user.lid || '') || label
    if (!id || byNum.has(id)) return
    byNum.set(id, { sock: s, id, label })
  }

  addSock(primarySock, 'active')
  addSock(global.sock, 'main')

  try {
    const subbot = require('./subbot.js')
    if (subbot && subbot.servers && typeof subbot.servers.values === 'function') {
      for (const srv of subbot.servers.values()) {
        for (const entry of srv.sessions.values()) {
          if (entry && entry.status === 'connected' && entry.sock?.user) {
            addSock(entry.sock, `S${srv.id}:${entry.phone || 'sub'}`)
          }
        }
      }
    }
  } catch {}

  return [...byNum.values()]
}

// Engine 1: Native Multi-Session WhatsApp Swarm React (each unique connected WhatsApp account reacts with a different emoji)
async function reactNativeSwarm(primarySock, parsed, emojiPool) {
  const sockets = collectConnectedSockets(primarySock)
  if (!sockets.length) {
    return { ok: false, reacted: 0, totalSessions: 0, emojisUsed: [], channelName: '', error: 'Koi connected WhatsApp session newsletterReactMessage support ke sath nahi mila.' }
  }

  // Resolve newsletter JID once
  let channelJid = ''
  let channelName = ''
  for (const item of sockets) {
    if (typeof item.sock.newsletterMetadata !== 'function') continue
    try {
      const md = await item.sock.newsletterMetadata('invite', parsed.code)
      if (md && md.id) {
        const norm = channels.normalize(md)
        channelJid = norm.id
        channelName = norm.name || ''
        break
      }
    } catch {}
  }

  if (!channelJid) {
    return { ok: false, reacted: 0, totalSessions: sockets.length, emojisUsed: [], channelName: '', error: 'Channel metadata load nahi ho saka — link check karein.' }
  }

  let reacted = 0
  let failed = 0
  const emojisUsed = []
  let lastError = ''

  for (let i = 0; i < sockets.length; i++) {
    const { sock } = sockets[i]
    const emoji = emojiPool[i % emojiPool.length]
    try {
      await sock.newsletterReactMessage(channelJid, String(parsed.serverId), emoji)
      reacted++
      emojisUsed.push(emoji)
    } catch (err) {
      // Retry once after following channel if unfollowed session got rejected
      let recovered = false
      if (typeof sock.newsletterFollow === 'function') {
        try {
          await sock.newsletterFollow(channelJid)
          await sleep(400)
          await sock.newsletterReactMessage(channelJid, String(parsed.serverId), emoji)
          reacted++
          emojisUsed.push(emoji)
          recovered = true
        } catch (err2) {
          lastError = err2?.message || String(err2)
        }
      }
      if (!recovered) {
        failed++
        if (!lastError) lastError = err?.message || String(err)
      }
    }
    // Anti-ban pacing between accounts
    if (i < sockets.length - 1) {
      await sleep(300 + Math.floor(Math.random() * 350))
    }
  }

  return {
    ok: reacted > 0,
    reacted,
    failed,
    totalSessions: sockets.length,
    emojisUsed,
    channelJid,
    channelName,
    error: reacted > 0 ? '' : (lastError || 'Native channel react failed')
  }
}

// Engine 2: Configurable 2,000+ Boost API / SMM Panel Integration (Railway ENV)
function getBoostConfig() {
  return {
    smmUrl: String(process.env.RCH_BOOST_URL || process.env.SMM_API_URL || global.APIs?.rchBoost || '').trim(),
    smmKey: decrypt(String(process.env.RCH_BOOST_KEY || process.env.SMM_API_KEY || global.apiKeys?.rchBoost || '').trim()),
    smmServices: String(process.env.RCH_BOOST_SERVICE || process.env.SMM_RCH_SERVICE || global.apiKeys?.rchBoostService || '')
      .split(',').map((s) => s.trim()).filter(Boolean),
    rchv2Url: String(process.env.RCHV2_URL || global.APIs?.rchv2 || '').trim(),
    rchv2Key: decrypt(String(process.env.RCHV2_API_KEY || global.apiKeys?.rchv2 || '').trim())
  }
}

async function reactBoostApi(parsed, emojiPool, targetCount = MIN_BOOST_COUNT) {
  const cfg = getBoostConfig()
  const count = Math.max(MIN_BOOST_COUNT, Math.min(MAX_BOOST_COUNT, Number(targetCount) || MIN_BOOST_COUNT))

  // 2A) Standard SMM Panel API v2 (splits minimum 2,000 across multiple emoji service IDs if comma-separated!)
  if (cfg.smmUrl && cfg.smmKey && cfg.smmServices.length) {
    const services = cfg.smmServices
    const perSvc = Math.ceil(count / services.length)
    const orderIds = []
    let totalOrdered = 0
    const errs = []

    for (let i = 0; i < services.length; i++) {
      const svcId = services[i]
      const qty = (i === services.length - 1) ? Math.max(100, count - totalOrdered) : perSvc
      try {
        const body = new URLSearchParams({
          key: cfg.smmKey,
          action: 'add',
          service: svcId,
          link: parsed.url,
          quantity: String(qty)
        }).toString()
        const { data } = await axios.post(cfg.smmUrl, body, {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': UA },
          timeout: 25000
        })
        if (data && (data.order || data.order_id || data.status === true || data.success === true)) {
          orderIds.push(String(data.order || data.order_id || 'OK'))
          totalOrdered += qty
        } else {
          errs.push(`S${svcId}: ${data?.error || data?.message || 'rejected'}`)
        }
      } catch (e) {
        errs.push(`S${svcId}: ${e?.response?.data?.error || e.message}`)
      }
    }

    if (orderIds.length) {
      return {
        configured: true,
        ok: true,
        provider: 'SMM Boost Panel',
        quantity: totalOrdered,
        orders: orderIds,
        emojis: emojiPool.slice(0, Math.max(services.length, 6))
      }
    }
    return { configured: true, ok: false, provider: 'SMM Boost Panel', error: errs.join('; ') || 'SMM order failed' }
  }

  // 2B) Custom RCHV2 API endpoint
  if (cfg.rchv2Url && cfg.rchv2Key) {
    const emojisStr = emojiPool.slice(0, 8).join(',')
    const headers = { 'x-api-key': cfg.rchv2Key, 'Content-Type': 'application/json', 'User-Agent': UA }
    try {
      let data
      try {
        ({ data } = await axios.post(cfg.rchv2Url, { url: parsed.url, emoji: emojisStr, reaction: emojisStr, quantity: count }, { headers, timeout: 35000 }))
      } catch (e) {
        const st = e.response?.status
        if (st !== 404 && st !== 405) throw e
        ({ data } = await axios.get(cfg.rchv2Url, { params: { url: parsed.url, emoji: emojisStr, quantity: count }, headers, timeout: 35000 }))
      }
      const ok = data && (data.status === true || data.success === true || data.status === 'success' || data.code === 200)
      if (ok) {
        return { configured: true, ok: true, provider: 'RCHV2 API', quantity: count, orders: [String(data?.order || data?.id || 'QUEUED')], emojis: emojiPool.slice(0, 8) }
      }
      return { configured: true, ok: false, provider: 'RCHV2 API', error: data?.message || data?.error || 'rejected' }
    } catch (e) {
      return { configured: true, ok: false, provider: 'RCHV2 API', error: e?.response?.data?.message || e.message }
    }
  }

  return { configured: false, ok: false, provider: '', error: '' }
}

// Engine 3: External Free/VIP Channel React APIs (bonus diverse reactions when online)
function loadVipState() {
  let state = { keyIndex: 0, keys: RCH_DEFAULT_KEYS, lastSync: 0 }
  try {
    if (fs.existsSync(STATE_FILE)) {
      const data = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'))
      if (typeof data.keyIndex === 'number') state.keyIndex = data.keyIndex
      if (Array.isArray(data.keys) && data.keys.length) state.keys = data.keys
      if (typeof data.lastSync === 'number') state.lastSync = data.lastSync
    }
  } catch {}
  return state
}

function saveVipState(state) {
  try {
    fs.mkdirSync(STATE_DIR, { recursive: true })
    fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2))
  } catch {}
}

async function syncVipKeys() {
  try {
    const authRes = await axios.post(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${RCH_FIREBASE_API_KEY}`, { returnSecureToken: true }, { headers: { Referer: 'https://reactionwa.online/', 'User-Agent': UA }, timeout: 8000 })
    const idToken = authRes.data?.idToken
    if (!idToken) return
    const dbRes = await axios.get(`${RCH_RTDB_URL}?auth=${idToken}`, { timeout: 8000 })
    if (!dbRes.data || typeof dbRes.data !== 'object') return
    const freshKeys = []
    for (const [name, val] of Object.entries(dbRes.data)) {
      if (val && val.active !== false && val.apiKey) {
        freshKeys.push({ name, apiKey: val.apiKey, domain: val.domain === '*' ? 'https://reactionwa.online' : (val.domain || 'https://reactionwa.online') })
      }
    }
    if (freshKeys.length) {
      const st = loadVipState()
      st.keys = freshKeys
      st.lastSync = Date.now()
      saveVipState(st)
    }
  } catch {}
}

async function reactExternalFreeApis(parsed, emojiPool) {
  syncVipKeys().catch(() => {})
  const diverse5 = emojiPool.slice(0, 5)
  const commaEmojis = diverse5.join(', ')
  const joinedEmojis = diverse5.join('')
  const succeeded = []
  const errors = []

  // 3A) reactionwa.online VIP queue
  try {
    const st = loadVipState()
    const keys = st.keys?.length ? st.keys : RCH_DEFAULT_KEYS
    let sent = false
    for (let i = 0; i < Math.min(keys.length, 3); i++) {
      const keyObj = keys[(st.keyIndex + i) % keys.length]
      const origin = keyObj.domain === '*' ? 'https://reactionwa.online' : keyObj.domain
      try {
        const { data } = await axios.post(RCH_API_ENDPOINT, { url: parsed.url, reaction: commaEmojis }, {
          headers: {
            'Content-Type': 'application/json',
            Origin: origin,
            Referer: origin.endsWith('/') ? origin : `${origin}/`,
            'x-api-key': keyObj.apiKey,
            'User-Agent': UA
          },
          timeout: 15000
        })
        if (data && (data.success === true || data.status === 'success')) {
          st.keyIndex = (st.keyIndex + i + 1) % keys.length
          saveVipState(st)
          succeeded.push(`reactionwa (${commaEmojis})`)
          sent = true
          break
        }
      } catch (e) {
        errors.push(`reactionwa: ${e?.response?.data?.error || e.message}`)
      }
    }
    if (!sent && !errors.length) errors.push('reactionwa: busy')
  } catch (e) {
    errors.push(`reactionwa: ${e.message}`)
  }

  // 3B) api-faa.my.id
  try {
    const base = String(global.APIs?.faa || 'https://api-faa.my.id').replace(/\/+$/, '')
    const { data } = await axios.get(`${base}/faa/react-channel`, {
      params: { url: parsed.url, react: joinedEmojis, emoji: joinedEmojis, apikey: 'faa-ganteng-sekali' },
      headers: { 'User-Agent': UA },
      timeout: 15000
    })
    if (data && (data.success === true || data.status === true || data.status === 'success' || data.code === 200)) {
      succeeded.push(`faa (${joinedEmojis})`)
    }
  } catch (e) {
    errors.push(`faa: ${e?.response?.status || e.message}`)
  }

  // 3C) api-cloud.my.id
  try {
    const { data } = await axios.get('https://api-cloud.my.id/tools/rchv2', {
      params: { link: parsed.url, emoji: diverse5[0] },
      headers: { 'User-Agent': UA },
      timeout: 12000
    })
    if (data && (data.status === true || data.status === 200 || data.success === true)) {
      succeeded.push(`cloud (${diverse5[0]})`)
    }
  } catch (e) {
    errors.push(`cloud: ${e?.response?.status || e.message}`)
  }

  return { ok: succeeded.length > 0, providers: succeeded, errors }
}

// Main Orchestrator: runs Native Multi-Session Swarm + Boost API (if configured) + External Free APIs
async function runChannelReact(primarySock, rawInput) {
  const parsed = parsePostUrl(rawInput)
  if (!parsed) {
    return {
      ok: false,
      error: 'Sahi WhatsApp Channel *post* link dein (akhir mein message ID zaroori hai).\nMisaal: https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d/158'
    }
  }

  const rest = String(rawInput || '').replace(LINK_RE, '').trim()
  const userEmojis = extractEmojis(rest)
  const emojiPool = buildEmojiPool(userEmojis)
  const targetCount = parseTargetCount(rest)

  // Run Native Multi-Session Swarm + SMM/Boost API + External Free APIs in parallel
  const [nativeRes, boostRes, extRes] = await Promise.all([
    reactNativeSwarm(primarySock, parsed, emojiPool).catch((e) => ({ ok: false, reacted: 0, totalSessions: 0, emojisUsed: [], channelName: '', error: e.message })),
    reactBoostApi(parsed, emojiPool, targetCount).catch((e) => ({ configured: true, ok: false, provider: 'Boost API', error: e.message })),
    reactExternalFreeApis(parsed, emojiPool).catch((e) => ({ ok: false, providers: [], errors: [e.message] }))
  ])

  const anySuccess = !!(nativeRes.ok || boostRes.ok || extRes.ok)
  return {
    ok: anySuccess,
    parsed,
    targetCount,
    emojiPool,
    native: nativeRes,
    boost: boostRes,
    external: extRes
  }
}

module.exports = {
  MIN_BOOST_COUNT,
  DEFAULT_EMOJI_POOL,
  parsePostUrl,
  extractEmojis,
  buildEmojiPool,
  parseTargetCount,
  collectConnectedSockets,
  reactNativeSwarm,
  reactBoostApi,
  reactExternalFreeApis,
  runChannelReact
}
