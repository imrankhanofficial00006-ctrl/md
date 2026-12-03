// cr: Abdul MD
// lib/haimiya_group.js — state & util saath ke liye feature group izafi (anti-tag, bungkam, blacklist, intro, wagera)
'use strict'
const { open } = require("../jstore.js")
const { userOf, isBot } = require("../utils.js")

const st = open('haimiyagroup', { g: {} })
const G = (jid) => (st.data.g[jid] ||= { antitagall: false, antitagsw: false, antivirtex: false, adminonly: false, muted: [], blacklist: [], intro: '', promoteText: '', demoteText: '', pin: '' })

// cache metadata admin (60 second) taake hook halka
const cache = new Map()
async function admins(sock, from) {
  const c = cache.get(from)
  if (c && Date.now() - c.at < 60000) return c
  const md = await sock.groupMetadata(from)
  const list = md.participants.filter((p) => p.admin).map((p) => userOf(p.jid || p.id || p.lid))
  const me = md.participants.find((p) => isBot(sock, p.jid || p.id || p.lid))
  const v = { at: Date.now(), admins: new Set(list), botAdmin: !!me?.admin, size: md.participants.length, subject: md.subject }
  cache.set(from, v)
  return v
}
const isAdminOf = async (sock, from, jid) => (await admins(sock, from)).admins.has(userOf(jid))
const del = (sock, from, msg) => sock.sendMessage(from, { delete: msg.key }).catch(() => {})

module.exports = { st, G, admins, isAdminOf, del }
