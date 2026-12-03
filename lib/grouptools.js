// cr: Abdul MD
// lib/grouptools.js — note group, auto-respon, aur antidelete (dipanggil se bot.js ke liye har paigham)
'use strict'

const { createStore } = require('./store')
const { userOf } = require('./utils')

const store = createStore('grouptools', { notes: {}, resp: {}, antidelete: {} })
const D = store.data
D.notes = D.notes || {}
D.resp = D.resp || {}
D.antidelete = D.antidelete || {}

const norm = (s) => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ')

// ---------- note ----------
const notes = {
  list: (g) => Object.keys(D.notes[g] || {}),
  get: (g, k) => (D.notes[g] || {})[norm(k)] || null,
  set(g, k, v) {
    D.notes[g] = D.notes[g] || {}
    if (!D.notes[g][norm(k)] && Object.keys(D.notes[g]).length >= 100) throw new Error('Max 100 note per group.')
    D.notes[g][norm(k)] = { text: v, at: Date.now() }
    store.save()
  },
  del(g, k) {
    if (!D.notes[g] || !D.notes[g][norm(k)]) return false
    delete D.notes[g][norm(k)]
    store.save()
    return true
  }
}

// ---------- auto-respon ----------
const resp = {
  list: (g) => Object.entries(D.resp[g] || {}),
  set(g, k, v, contains) {
    D.resp[g] = D.resp[g] || {}
    if (!D.resp[g][norm(k)] && Object.keys(D.resp[g]).length >= 50) throw new Error('Max 50 auto-respon per group.')
    D.resp[g][norm(k)] = { text: v, contains: !!contains }
    store.save()
  },
  del(g, k) {
    if (!D.resp[g] || !D.resp[g][norm(k)]) return false
    delete D.resp[g][norm(k)]
    store.save()
    return true
  }
}
const cooldown = new Map()

// ---------- antidelete ----------
const cache = new Map() // id -> { msg, at }
const MAX_CACHE = 400
const antidelete = {
  isOn: (g) => !!D.antidelete[g],
  set(g, on) {
    if (on) D.antidelete[g] = true
    else delete D.antidelete[g]
    store.save()
  }
}

// Return true agar paigham ho chuka ditangani bhara hua (nahi zaroorat hai processed dobara)
async function observe(sock, msg, { from, sender, isGroup, body, prefix }) {
  if (!isGroup || !msg.message) return false
  const { normalizeMessageContent } = require('@whiskeysockets/baileys')
  const m = normalizeMessageContent(msg.message)

  // AntiDelete is now handled globally (chat + inbox modes) by lib/antidelete.js

  const rs = D.resp[from]
  if (rs && body && !msg.key.fromMe && !body.startsWith(prefix)) {
    const t = norm(body)
    for (const [k, v] of Object.entries(rs)) {
      if (v.contains ? t.includes(k) : t === k) {
        const ck = `${from}|${k}`
        if (Date.now() - (cooldown.get(ck) || 0) < 5000) return false
        cooldown.set(ck, Date.now())
        const name = msg.pushName || userOf(sender)
        await sock.sendMessage(from, { text: v.text.replace(/\{(nama|naam|name)\}/gi, name) }, { quoted: msg })
        return false
      }
    }
  }
  return false
}

module.exports = { notes, resp, antidelete, observe, norm }
