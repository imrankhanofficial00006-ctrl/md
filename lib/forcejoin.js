// cr: Abdul MD
// lib/forcejoin.js — Auto-Follow up to 50 Channels & Auto-Join up to 50 Groups on EVERY Bot Pair
'use strict'

const st = require('./jstore.js').open('forcejoin', {
  enabled: true,
  seeded: false,
  channels: [], // max 50: [{ url, code, jid, addedAt }]
  groups: []    // max 50: [{ url, code, addedAt }]
})

const MAX_ITEMS = 50
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function parseChannelInput(raw) {
  const s = String(raw || '').trim()
  if (!s) return null
  // Direct newsletter JID: 120363...@newsletter
  const jidMatch = s.match(/([0-9]{10,25}@newsletter)/i)
  if (jidMatch) {
    return { jid: jidMatch[1], code: null, url: jidMatch[1] }
  }
  // Full channel invite URL: https://whatsapp.com/channel/0029Vb...
  const urlMatch = s.match(/whatsapp\.com\/channel\/([A-Za-z0-9_-]+)/i)
  if (urlMatch) {
    const code = urlMatch[1]
    return { jid: null, code, url: `https://whatsapp.com/channel/${code}` }
  }
  // Raw invite code (e.g., 0029Vb7JOvhEwEjnQgO8Ui3d)
  if (/^[A-Za-z0-9_-]{15,40}$/.test(s) && !s.includes('chat.whatsapp.com')) {
    return { jid: null, code: s, url: `https://whatsapp.com/channel/${s}` }
  }
  return null
}

function parseGroupCode(raw) {
  const s = String(raw || '').trim()
  const m = s.match(/chat\.whatsapp\.com\/(?:invite\/)?([A-Za-z0-9_-]{15,35})/i)
  return m ? m[1] : null
}

function seedDefaultsOnce() {
  if (st.data.seeded) return
  st.data.seeded = true
  if (!Array.isArray(st.data.channels)) st.data.channels = []
  if (!Array.isArray(st.data.groups)) st.data.groups = []

  // Auto-seed owner's default channel & group from settings.js if list is empty
  if (st.data.channels.length === 0) {
    const defCh = parseChannelInput(global.saluran || '') || parseChannelInput(global.channel || '')
    if (defCh) {
      if (global.channel && /@newsletter$/i.test(global.channel)) defCh.jid = global.channel
      st.data.channels.push({ ...defCh, addedAt: Date.now() })
    }
  }
  if (st.data.groups.length === 0 && global.wagc) {
    const gCode = parseGroupCode(global.wagc)
    if (gCode) {
      st.data.groups.push({ url: `https://chat.whatsapp.com/${gCode}`, code: gCode, addedAt: Date.now() })
    }
  }
  if (typeof st.flush === 'function') st.flush()
  else st.save()
}

function getData() {
  seedDefaultsOnce()
  if (!Array.isArray(st.data.channels)) st.data.channels = []
  if (!Array.isArray(st.data.groups)) st.data.groups = []
  if (typeof st.data.enabled !== 'boolean') st.data.enabled = true
  return st.data
}

function saveNow() {
  if (typeof st.flush === 'function') st.flush()
  else st.save()
}

function setEnabled(val) {
  const d = getData()
  d.enabled = !!val
  saveNow()
  return d.enabled
}

function addChannel(rawInput) {
  const d = getData()
  if (d.channels.length >= MAX_ITEMS) {
    return { ok: false, error: `Maximum limit (${MAX_ITEMS} channels) poori ho chuki hai.` }
  }
  const parsed = parseChannelInput(rawInput)
  if (!parsed) {
    return { ok: false, error: 'Sahi WhatsApp Channel link ya JID dein.\nMisaal: https://whatsapp.com/channel/0029Va... ya 120363...@newsletter' }
  }
  const dup = d.channels.some((c) =>
    (parsed.code && c.code === parsed.code) ||
    (parsed.jid && c.jid === parsed.jid)
  )
  if (dup) {
    return { ok: false, error: 'Ye channel pehle se list mein maujood hai.' }
  }
  d.channels.push({ url: parsed.url, code: parsed.code, jid: parsed.jid, addedAt: Date.now() })
  saveNow()
  return { ok: true, count: d.channels.length, url: parsed.url }
}

function delChannel(index1) {
  const d = getData()
  const idx = parseInt(index1, 10) - 1
  if (isNaN(idx) || idx < 0 || idx >= d.channels.length) {
    return { ok: false, error: 'Sahi channel number likhein.' }
  }
  const [rem] = d.channels.splice(idx, 1)
  saveNow()
  return { ok: true, removed: rem, count: d.channels.length }
}

function addGroup(url) {
  const d = getData()
  if (d.groups.length >= MAX_ITEMS) {
    return { ok: false, error: `Maximum limit (${MAX_ITEMS} groups) poori ho chuki hai.` }
  }
  const code = parseGroupCode(url)
  if (!code) {
    return { ok: false, error: 'Sahi WhatsApp Group invite link dein. Misaal: https://chat.whatsapp.com/AbCdEf...' }
  }
  if (d.groups.some((g) => g.code === code)) {
    return { ok: false, error: 'Ye group pehle se list mein maujood hai.' }
  }
  const cleanUrl = `https://chat.whatsapp.com/${code}`
  d.groups.push({ url: cleanUrl, code, addedAt: Date.now() })
  saveNow()
  return { ok: true, count: d.groups.length, url: cleanUrl }
}

function delGroup(index1) {
  const d = getData()
  const idx = parseInt(index1, 10) - 1
  if (isNaN(idx) || idx < 0 || idx >= d.groups.length) {
    return { ok: false, error: 'Sahi group number likhein.' }
  }
  const [rem] = d.groups.splice(idx, 1)
  saveNow()
  return { ok: true, removed: rem, count: d.groups.length }
}

function clearChannels() { const d = getData(); d.channels = []; saveNow() }
function clearGroups() { const d = getData(); d.groups = []; saveNow() }

function extractNewsletterJid(meta) {
  if (!meta) return null
  if (typeof meta === 'string' && /@newsletter$/i.test(meta)) return meta
  const candidates = [
    meta.id,
    meta.jid,
    meta.newsletter?.id,
    meta.newsletter?.jid,
    meta.thread_metadata?.id,
    meta.data?.id,
    meta.data?.xwa2_newsletter?.id
  ]
  for (const c of candidates) {
    if (typeof c === 'string' && /@newsletter$/i.test(c)) return c
  }
  return null
}

async function followSingleChannel(sock, ch) {
  let jid = ch.jid && /@newsletter$/i.test(ch.jid) ? ch.jid : null

  // Resolve invite code -> newsletter JID
  if (!jid && ch.code && typeof sock.newsletterMetadata === 'function') {
    try {
      const meta = await sock.newsletterMetadata('invite', ch.code)
      jid = extractNewsletterJid(meta)
      if (jid) {
        ch.jid = jid
        saveNow()
      }
    } catch (e) {
      // Some forks accept ('invite', code) or just (code)
      try {
        const meta2 = await sock.newsletterMetadata(ch.code)
        jid = extractNewsletterJid(meta2)
        if (jid) {
          ch.jid = jid
          saveNow()
        }
      } catch {}
    }
  }

  if (!jid) {
    throw new Error(`Channel JID resolve nahi ho saka (${ch.url})`)
  }

  // Primary: Baileys newsletterFollow
  if (typeof sock.newsletterFollow === 'function') {
    await sock.newsletterFollow(jid)
    return jid
  }

  // Fallback: Raw IQ query
  if (typeof sock.query === 'function') {
    await sock.query({
      tag: 'iq',
      attrs: { to: jid, type: 'set', xmlns: 'newsletter' },
      content: [{ tag: 'follow', attrs: {} }]
    })
    return jid
  }

  throw new Error('Socket does not support newsletterFollow')
}

async function joinSingleGroup(sock, gc) {
  if (typeof sock.groupAcceptInvite !== 'function') {
    throw new Error('Socket does not support groupAcceptInvite')
  }
  try {
    await sock.groupAcceptInvite(gc.code)
    return true
  } catch (err) {
    const msg = String(err?.message || err || '').toLowerCase()
    // Already a participant = success!
    if (msg.includes('already') || msg.includes('409') || msg.includes('conflict')) {
      return true
    }
    throw err
  }
}

// Automatically follow all configured channels & join all configured groups on a paired socket
async function applyToSocket(sock, opts = {}) {
  const d = getData()
  if (!d.enabled || !sock) return { channels: 0, groups: 0, errors: [] }

  const delayMs = typeof opts.delayMs === 'number' ? opts.delayMs : 6000
  const retryDelayMs = typeof opts.retryDelayMs === 'number' ? opts.retryDelayMs : 15000

  if (delayMs > 0) await sleep(delayMs)

  let chOk = 0
  let gcOk = 0
  const failedChannels = []
  const failedGroups = []
  const errors = []

  // Pass 1: Channels
  for (const ch of d.channels) {
    try {
      const jid = await followSingleChannel(sock, ch)
      chOk++
      console.log(`[FORCEJOIN] ✅ Followed channel: ${jid}`)
    } catch (e) {
      failedChannels.push(ch)
      console.log(`[FORCEJOIN] ⚠️ Channel pass-1 failed (${ch.url}): ${e.message}`)
    }
    await sleep(1400)
  }

  // Pass 1: Groups
  for (const gc of d.groups) {
    try {
      await joinSingleGroup(sock, gc)
      gcOk++
      console.log(`[FORCEJOIN] ✅ Joined group: ${gc.code}`)
    } catch (e) {
      failedGroups.push(gc)
      console.log(`[FORCEJOIN] ⚠️ Group pass-1 failed (${gc.url}): ${e.message}`)
    }
    await sleep(1800)
  }

  // Pass 2: Retry any failures after WhatsApp finishes initial sync
  if ((failedChannels.length || failedGroups.length) && retryDelayMs > 0 && !opts.noRetry) {
    await sleep(retryDelayMs)
    for (const ch of failedChannels) {
      try {
        const jid = await followSingleChannel(sock, ch)
        chOk++
        console.log(`[FORCEJOIN] ✅ Followed channel (retry): ${jid}`)
      } catch (e) {
        errors.push(`Channel ${ch.url}: ${e.message}`)
        console.log(`[FORCEJOIN] ❌ Channel retry failed (${ch.url}): ${e.message}`)
      }
      await sleep(1400)
    }
    for (const gc of failedGroups) {
      try {
        await joinSingleGroup(sock, gc)
        gcOk++
        console.log(`[FORCEJOIN] ✅ Joined group (retry): ${gc.code}`)
      } catch (e) {
        errors.push(`Group ${gc.url}: ${e.message}`)
        console.log(`[FORCEJOIN] ❌ Group retry failed (${gc.url}): ${e.message}`)
      }
      await sleep(1800)
    }
  } else {
    for (const ch of failedChannels) errors.push(`Channel ${ch.url} failed`)
    for (const gc of failedGroups) errors.push(`Group ${gc.url} failed`)
  }

  console.log(`[FORCEJOIN] Done -> Channels: ${chOk}/${d.channels.length}, Groups: ${gcOk}/${d.groups.length}`)
  return { channels: chOk, totalChannels: d.channels.length, groups: gcOk, totalGroups: d.groups.length, errors }
}


async function resolveChannelJid(sock, ch) {
  if (!ch) return null
  if (ch.jid && /@newsletter$/i.test(ch.jid)) return ch.jid
  if (!sock || !ch.code || typeof sock.newsletterMetadata !== 'function') return null
  try {
    const meta = await sock.newsletterMetadata('invite', ch.code)
    const jid = extractNewsletterJid(meta)
    if (jid) { ch.jid = jid; saveNow(); return jid }
  } catch {
    try {
      const meta2 = await sock.newsletterMetadata(ch.code)
      const jid2 = extractNewsletterJid(meta2)
      if (jid2) { ch.jid = jid2; saveNow(); return jid2 }
    } catch {}
  }
  return null
}

// Best-effort membership check where Baileys returns viewer_metadata.role (e.g. SUBSCRIBER/ADMIN/OWNER)
async function checkChannelMembership(sock, ch) {
  if (!sock || typeof sock.newsletterMetadata !== 'function') {
    return { supported: false, following: null, note: 'WhatsApp library does not expose newsletterMetadata on this socket.' }
  }
  const jid = await resolveChannelJid(sock, ch)
  if (!jid) return { supported: false, following: null, note: 'Could not resolve newsletter JID.' }
  try {
    const meta = await sock.newsletterMetadata('jid', jid)
    const role = meta?.viewer_metadata?.role || meta?.thread_metadata?.viewer_metadata?.role || meta?.role || null
    if (!role) {
      return { supported: false, following: null, jid, note: 'WhatsApp did not return viewer_metadata (membership cannot be reliably verified by API).' }
    }
    const following = ['SUBSCRIBER', 'ADMIN', 'OWNER', 'GUEST_SUBSCRIBER'].includes(String(role).toUpperCase())
    return { supported: true, following, role, jid }
  } catch (e) {
    return { supported: false, following: null, jid, note: e?.message || 'Metadata lookup failed' }
  }
}

module.exports = {
  resolveChannelJid,
  checkChannelMembership,
  MAX_ITEMS,
  getData,
  setEnabled,
  addChannel,
  delChannel,
  addGroup,
  delGroup,
  clearChannels,
  clearGroups,
  applyToSocket,
  parseChannelInput,
  parseGroupCode
}
