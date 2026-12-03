// cr: Abdul MD
// .votepoll — WhatsApp Channel Poll Voter (Multi-Engine API + Proxy Fallback + Native Multi-Socket Support)
'use strict'

const axios = require('axios')
const crypto = require('crypto')

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const POST_URL_RE = /https?:\/\/(?:www\.|m\.)?whatsapp\.com\/channel\/([A-Za-z0-9_-]+)\/(\d+)/i

// Optional proxy pool for rate-limited public APIs
let proxyPool = []
let proxyIndex = 0
let lastProxyFetch = 0
let proxyAgents = null

function brandName() {
  return String(global.botname || 'Abdul MD').trim() || 'Abdul MD'
}

function ownerName() {
  return String(global.ownername || brandName()).trim() || 'Abdul MD'
}

function toText(v) {
  if (v == null) return ''
  if (typeof v === 'string') return v.trim()
  if (typeof v === 'number' || typeof v === 'boolean') return String(v)
  if (v instanceof Error) return v.message || String(v)
  if (typeof v === 'object') {
    for (const k of ['message', 'error', 'msg', 'detail', 'reason', 'statusText']) {
      const t = toText(v[k])
      if (t) return t
    }
    try { return JSON.stringify(v).slice(0, 220) } catch { return 'Unrecognized response' }
  }
  return String(v)
}

function formatErr(err) {
  const status = err?.response?.status
  const d = err?.response?.data
  let msg = ''
  if (typeof d === 'string' && d) {
    msg = /<html|<!doctype/i.test(d)
      ? `API server returned an error page${status ? ` (HTTP ${status})` : ''}`
      : d.slice(0, 180)
  } else if (d) {
    msg = toText(d)
  }
  if (!msg) msg = toText(err?.message) || 'Unknown error'
  if (status && !msg.includes(String(status))) msg += ` (HTTP ${status})`
  return msg
}

function parseChannelPost(rawText) {
  const m = String(rawText || '').match(POST_URL_RE)
  if (!m) return null
  return {
    code: m[1],
    serverId: m[2],
    cleanUrl: `https://whatsapp.com/channel/${m[1]}/${m[2]}`
  }
}

async function loadProxyAgents() {
  if (proxyAgents !== null) return proxyAgents
  try {
    const { HttpsProxyAgent } = require('https-proxy-agent')
    const { SocksProxyAgent } = require('socks-proxy-agent')
    proxyAgents = { HttpsProxyAgent, SocksProxyAgent }
  } catch {
    proxyAgents = false
  }
  return proxyAgents
}

async function fetchProxies() {
  const now = Date.now()
  if (proxyPool.length && now - lastProxyFetch < 300000) return proxyPool
  const pool = []
  try {
    const res = await axios.get(
      'https://api.proxyscrape.com/v4/free-proxy-list/get?request=display_proxies&proxy_format=protocolipport&format=text&protocol=socks5&timeout=4000',
      { timeout: 6000 }
    )
    if (typeof res.data === 'string') {
      for (const line of res.data.split('\n')) {
        const clean = line.trim()
        if (clean.startsWith('socks5://')) pool.push({ type: 'socks5', url: clean })
      }
    }
  } catch {}
  if (pool.length) {
    proxyPool = pool.slice(0, 30)
    lastProxyFetch = now
  }
  return proxyPool
}

async function nextProxyAgent() {
  const lib = await loadProxyAgents()
  if (!lib) return null
  await fetchProxies()
  if (!proxyPool.length) return null
  const item = proxyPool[proxyIndex++ % proxyPool.length]
  return item.type === 'socks5' ? new lib.SocksProxyAgent(item.url) : new lib.HttpsProxyAgent(item.url)
}

function isApiSuccess(d) {
  if (!d || typeof d !== 'object') return false
  if (d.status === false || d.success === false || d.ok === false || d.error) return false
  return (
    d.status === true ||
    d.success === true ||
    d.ok === true ||
    d.status === 200 ||
    String(d.status).toLowerCase() === 'success' ||
    !!d.result
  )
}

// ---------- Engine 1: Izzxd Poll Vote API ----------
async function tryIzzxdApi(post, optionValue) {
  const apikey = String(process.env.IZZXD_KEY || global.izzxdkey || '').trim()
  if (!apikey) throw new Error('API key not configured')

  const base = 'https://api.izzxd.my.id/api/whatsapp/votech'
  const headers = {
    'User-Agent': UA,
    Accept: 'application/json, text/plain, */*',
    Referer: 'https://api.izzxd.my.id/'
  }

  let lastErr = null
  for (let attempt = 1; attempt <= 2; attempt++) {
    const agent = attempt > 1 ? await nextProxyAgent() : null
    try {
      const res = await axios.get(base, {
        params: { url: post.cleanUrl, option: optionValue, apikey },
        headers,
        timeout: 22000,
        ...(agent ? { httpAgent: agent, httpsAgent: agent, proxy: false } : {})
      })
      const d = res.data
      if (!isApiSuccess(d)) {
        throw new Error(toText(d?.error) || toText(d?.message) || 'Rejected by server')
      }
      const r = [d.result, d.data].find((x) => x && typeof x === 'object' && !Array.isArray(x)) || {}
      return {
        engine: 'Cloud Vote API #1',
        option: r.option ?? optionValue,
        total: r.total ?? 1,
        success: r.success ?? 1,
        failed: r.failed ?? 0,
        note: [d.message, typeof d.result === 'string' ? d.result : r.message].map(toText).find(Boolean) || ''
      }
    } catch (e) {
      lastErr = e
      const st = e?.response?.status || 0
      if (![403, 429, 502, 503].includes(st) && !['ECONNRESET', 'ETIMEDOUT'].includes(e?.code)) break
    }
  }
  throw new Error(formatErr(lastErr))
}

// ---------- Engine 2: Jiyyad Channel Vote API (Keyless + Proxy Retry) ----------
async function tryJiyyadApi(post, optionValue) {
  const base = 'https://pollchbyjiyyad-21.vercel.app'
  const headers = {
    'User-Agent': UA,
    Accept: 'application/json, text/plain, */*',
    'Content-Type': 'application/json',
    Origin: base,
    Referer: `${base}/`
  }

  let lastErr = null
  for (let attempt = 1; attempt <= 3; attempt++) {
    const agent = attempt > 1 ? await nextProxyAgent() : null
    try {
      const res = await axios.post(
        `${base}/api/vote`,
        { url: post.cleanUrl, pesan: String(optionValue), option: optionValue },
        {
          headers,
          timeout: 22000,
          ...(agent ? { httpAgent: agent, httpsAgent: agent, proxy: false } : {})
        }
      )
      const d = res.data
      if (!isApiSuccess(d)) {
        throw new Error(toText(d?.error) || toText(d?.message) || 'Rejected by server')
      }
      const r = [d.result, d.data].find((x) => x && typeof x === 'object' && !Array.isArray(x)) || {}
      return {
        engine: 'Cloud Vote API #2',
        option: r.option ?? optionValue,
        total: r.total ?? 1,
        success: r.success ?? 1,
        failed: r.failed ?? 0,
        note: [r.message, d.message].map(toText).find(Boolean) || ''
      }
    } catch (e) {
      lastErr = e
      const st = e?.response?.status || 0
      const retryable = st === 429 || st === 403 || st >= 500 || ['ECONNRESET', 'ETIMEDOUT'].includes(e?.code)
      if (!retryable) break
    }
  }
  throw new Error(formatErr(lastErr))
}

// ---------- Engine 3: Keyless Community Fallback APIs ----------
async function tryCommunityApis(post, optionValue) {
  const encUrl = encodeURIComponent(post.cleanUrl)
  const encOpt = encodeURIComponent(String(optionValue))
  const endpoints = [
    `https://api-faa.my.id/faa/vote-channel?url=${encUrl}&option=${encOpt}`,
    `https://api-faa.my.id/faa/votepoll?url=${encUrl}&option=${encOpt}`,
    `https://api.siputzx.my.id/api/tools/votech?url=${encUrl}&option=${encOpt}`
  ]
  const errs = []
  for (const ep of endpoints) {
    try {
      const res = await axios.get(ep, { headers: { 'User-Agent': UA, Accept: 'application/json' }, timeout: 15000 })
      const d = res.data
      if (isApiSuccess(d)) {
        const r = [d.result, d.data].find((x) => x && typeof x === 'object') || {}
        return {
          engine: 'Cloud Vote API #3',
          option: r.option ?? optionValue,
          total: r.total ?? 1,
          success: r.success ?? 1,
          failed: r.failed ?? 0,
          note: [d.message, r.message].map(toText).find(Boolean) || ''
        }
      }
      errs.push(toText(d?.message || d?.error || 'invalid response'))
    } catch (e) {
      errs.push(formatErr(e))
    }
  }
  throw new Error(errs[0] || 'Unavailable')
}

// ---------- Engine 4: Native Baileys Multi-Socket Vote (Main Bot + Paired Sub-Bots) ----------
function collectLiveSockets(primarySock) {
  const list = []
  const seen = new Set()
  const add = (s) => {
    if (!s || seen.has(s)) return
    seen.add(s)
    list.push(s)
  }
  if (primarySock) add(primarySock)
  if (global.sock) add(global.sock)
  try {
    const subbot = require('../../lib/subbot.js')
    if (subbot && subbot.activeSockets) {
      for (const [, entry] of subbot.activeSockets.entries()) {
        if (entry && !entry.stopped && entry.status === 'connected' && entry.sock) {
          add(entry.sock)
        }
      }
    }
  } catch {}
  return list
}

function extractNewsletterJid(meta) {
  if (!meta) return null
  if (typeof meta === 'string' && /@newsletter$/i.test(meta)) return meta
  for (const c of [meta.id, meta.jid, meta.newsletter?.id, meta.thread_metadata?.id, meta.data?.id]) {
    if (typeof c === 'string' && /@newsletter$/i.test(c)) return c
  }
  return null
}

async function voteWithSingleSocket(s, jid, serverId, optionIndex, optionText) {
  // Ensure channel is followed before voting
  if (typeof s.newsletterFollow === 'function') {
    try { await s.newsletterFollow(jid) } catch {}
  }

  // 1) Direct Baileys fork helper if available
  const directFn = s.newsletterVotePoll || s.newsletterPollVote || s.voteNewsletterPoll
  if (typeof directFn === 'function') {
    await directFn.call(s, jid, String(serverId), optionText || optionIndex)
    return true
  }

  // 2) Fetch poll creation message to resolve option hash + submit newsletter vote node
  if (typeof s.newsletterFetchMessages === 'function' && typeof s.query === 'function') {
    const fetched = await s.newsletterFetchMessages('jid', jid, 25, Number(serverId) + 1)
    const msgs = Array.isArray(fetched) ? fetched : (fetched?.messages || fetched?.data || [])
    const target = msgs.find((x) => String(x?.server_id || x?.serverId || x?.key?.server_id || x?.id) === String(serverId))
    const pollMsg =
      target?.message?.pollCreationMessageV3 ||
      target?.message?.pollCreationMessageV2 ||
      target?.message?.pollCreationMessage
    if (pollMsg && Array.isArray(pollMsg.options) && pollMsg.options.length) {
      let chosen = null
      if (Number.isInteger(optionIndex) && optionIndex >= 1 && optionIndex <= pollMsg.options.length) {
        chosen = pollMsg.options[optionIndex - 1]
      } else if (optionText) {
        const low = optionText.toLowerCase()
        chosen = pollMsg.options.find((o) => String(o.optionName || '').toLowerCase().includes(low))
      }
      if (!chosen) throw new Error(`Option #${optionIndex} out of range (poll has ${pollMsg.options.length} options)`)

      const optName = String(chosen.optionName || '')
      const optHash = chosen.optionHash
        ? Buffer.from(chosen.optionHash, 'hex')
        : crypto.createHash('sha256').update(optName).digest()

      const { proto } = require('@whiskeysockets/baileys')
      const encVote = proto.Message.PollVoteMessage.encode({ selectedOptions: [optHash] }).finish()
      const msgId = crypto.randomBytes(8).toString('hex').toUpperCase()

      const ack = await s.query({
        tag: 'message',
        attrs: {
          to: jid,
          type: 'poll',
          id: msgId
        },
        content: [
          { tag: 'meta', attrs: { polltype: 'vote' } },
          {
            tag: 'enc',
            attrs: { v: '2', type: 'poll_vote', mediatype: 'poll' },
            content: encVote
          },
          { tag: 'server_id', attrs: {}, content: Buffer.from(String(serverId)) }
        ]
      })
      if (ack && ack.attrs?.type === 'error') {
        throw new Error('WhatsApp rejected native poll vote')
      }
      return true
    }
  }

  throw new Error('Installed Baileys build does not expose newsletter poll voting')
}

async function tryNativeMultiSocket(primarySock, post, optionIndex, optionText) {
  const sockets = collectLiveSockets(primarySock)
  if (!sockets.length) throw new Error('No connected WhatsApp sessions available')

  let jid = null
  for (const s of sockets) {
    if (typeof s.newsletterMetadata === 'function') {
      try {
        const meta = await s.newsletterMetadata('invite', post.code)
        jid = extractNewsletterJid(meta)
        if (jid) break
      } catch {}
    }
  }
  if (!jid) throw new Error('Could not resolve Channel JID from post link')

  let success = 0
  let failed = 0
  let lastErr = ''
  for (const s of sockets) {
    try {
      await voteWithSingleSocket(s, jid, post.serverId, optionIndex, optionText)
      success++
    } catch (e) {
      failed++
      lastErr = formatErr(e)
    }
  }

  if (success === 0) {
    throw new Error(lastErr || 'Native socket vote unsupported on this session')
  }

  return {
    engine: `Native Multi-Session (${sockets.length} connected)`,
    option: optionText || optionIndex,
    total: sockets.length,
    success,
    failed,
    note: `Voted directly via ${success} connected ${brandName()} session(s).`
  }
}

async function checkEngineStatus(sock) {
  const sockets = collectLiveSockets(sock)
  const checks = await Promise.all([
    axios.get('https://pollchbyjiyyad-21.vercel.app/', { headers: { 'User-Agent': UA }, timeout: 8000 })
      .then(() => 'Online ✅')
      .catch((e) => `Offline ❌ (${e?.response?.status || e.code || 'err'})`),
    axios.get('https://api.izzxd.my.id/', { headers: { 'User-Agent': UA }, timeout: 8000 })
      .then(() => (process.env.IZZXD_KEY || global.izzxdkey ? 'Online ✅' : 'Key Missing ⚠️'))
      .catch((e) => `Offline ❌ (${e?.response?.status || e.code || 'err'})`)
  ])
  return {
    jiyyad: checks[0],
    izzxd: checks[1],
    sockets: sockets.length
  }
}

module.exports = {
  name: 'votepoll',
  command: ['votepoll', 'votech2', 'pollvote', 'chvote'],
  category: 'channel',
  emoji: '🗳️',
  desc: 'Vote on a WhatsApp Channel poll post (Multi-Engine)',
  usage: '<channel_post_link> <option_number>',
  owner: true,
  plain: true,
  selfReact: true,
  run: async ({ sock, msg, prefix, command, text, reply, react }) => {
    const p = prefix || '.'
    const brand = brandName()
    const rawInput = String(text || '').trim()

    // Status diagnostic mode
    if (rawInput.toLowerCase() === 'status') {
      await react('⏳')
      const st = await checkEngineStatus(sock)
      await react('✅')
      return reply([
        `╭───「 📡 *${brand.toUpperCase()} — VOTE ENGINE STATUS* 」───╮`,
        `│ ▸ *Cloud Engine #1* : ${st.izzxd}`,
        `│ ▸ *Cloud Engine #2* : ${st.jiyyad}`,
        `│ ▸ *Active Sessions* : ${st.sockets} connected`,
        '╰─────────────────────────────────────────────╯',
        `_Powered by ${brand}_`
      ].join('\n'))
    }

    // Support quoted message containing the channel post URL
    const quoted = msg?.message?.extendedTextMessage?.contextInfo?.quotedMessage
    const quotedText = quoted?.conversation || quoted?.extendedTextMessage?.text || quoted?.imageMessage?.caption || ''

    const post = parseChannelPost(rawInput) || parseChannelPost(quotedText)

    if (!rawInput && !post) {
      return reply([
        `╭───「 🗳️ *${brand.toUpperCase()} — CHANNEL POLL VOTE* 」───╮`,
        '│ *USAGE:*',
        `│ • *${p}${command} <channel_post_link> <option_number>*`,
        `│ • *${p}${command} status* — Check vote engines`,
        '│',
        '│ *TIP:*',
        '│ Paste any WhatsApp Channel poll post link',
        '│ followed by the option number (starting from 1),',
        '│ or reply to a post link with the option number.',
        '╰───────────────────────────────────────────────╯',
        `_Powered by ${brand}_`
      ].join('\n'))
    }

    if (!post) {
      return reply([
        `❌ *Invalid Channel Post Link*`,
        '',
        'Please provide a valid WhatsApp Channel *post* link that ends with a post number.',
        `Usage: *${p}${command} <channel_post_link> <option_number>*`,
        '',
        `_Powered by ${brand}_`
      ].join('\n'))
    }

    // Extract option (number or text) after removing the URL
    const remainder = rawInput.replace(POST_URL_RE, '').replace(/\?\S*/g, '').trim()
    const optNum = parseInt(remainder, 10)
    const hasNum = Number.isInteger(optNum) && optNum >= 1
    const optionValue = hasNum ? optNum : remainder

    if (!optionValue) {
      return reply([
        `❌ *Missing Poll Option*`,
        '',
        'Please specify the poll option number (starting from 1).',
        `Usage: *${p}${command} <channel_post_link> 1*`,
        '',
        `_Powered by ${brand}_`
      ].join('\n'))
    }

    const started = Date.now()
    await react('⏳')

    const failures = []
    const engines = [
      ['Cloud API #1', () => tryIzzxdApi(post, optionValue)],
      ['Cloud API #2', () => tryJiyyadApi(post, optionValue)],
      ['Cloud API #3', () => tryCommunityApis(post, optionValue)],
      ['Native Session', () => tryNativeMultiSocket(sock, post, hasNum ? optNum : null, hasNum ? null : remainder)]
    ]

    let result = null
    for (const [label, runEngine] of engines) {
      try {
        result = await runEngine()
        if (result) break
      } catch (err) {
        failures.push(`${label}: ${formatErr(err)}`)
      }
    }

    if (!result) {
      console.error('[VOTEPOLL] All engines failed:', failures.join(' | '))
      await react('❌')
      return reply([
        `╭───「 ❌ *${brand.toUpperCase()} — POLL VOTE FAILED* 」───╮`,
        `│ ▸ *Post ID* : #${post.serverId}`,
        `│ ▸ *Option*  : ${optionValue}`,
        `│ ▸ *Time*    : ${Date.now() - started}ms`,
        '├──────────────────────────────────────────────┤',
        '│ *Diagnostics:*',
        ...failures.map((f) => `│ • ${f.slice(0, 95)}`),
        '╰──────────────────────────────────────────────╯',
        `_Run *${p}${command} status* to check live server status._`,
        `_Powered by ${brand}_`
      ].join('\n'))
    }

    await react('✅')
    const lines = [
      `╭───「 ✅ *${brand.toUpperCase()} — POLL VOTE SENT* 」───╮`,
      `│ ▸ *Option*  : #${result.option}`,
      `│ ▸ *Post ID* : #${post.serverId}`,
      `│ ▸ *Engine*  : ${result.engine}`,
      `│ ▸ *Success* : ${result.success} / ${result.total}`,
      result.failed ? `│ ▸ *Failed*  : ${result.failed}` : '',
      `│ ▸ *Time*    : ${Date.now() - started}ms`,
      '╰────────────────────────────────────────────╯'
    ].filter(Boolean)

    if (result.note) lines.push('', `_${result.note.slice(0, 250)}_`)
    lines.push(`_Powered by ${brand} • ${ownerName()}_`)

    return reply(lines.join('\n'))
  }
}
