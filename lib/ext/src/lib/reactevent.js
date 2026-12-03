// cr: Abdul MD
// lib/reactevent.js
const fs = require('fs')
const path = require('path')
const { getDatabase } = require("./database.js")

// Sab stub type "notif event group" (badlein naam, Photo, tafseel, invite link,
// settings, member dakhil hon/bahir niklein/promote/demote, wagera)
const GROUP_EVENT_STUBS = new Set([
  21, // GROUP_CHANGE_SUBJECT      - badlein naam group
  22, // GROUP_CHANGE_ICON - badlein Photo group
  23, // GROUP_CHANGE_INVITE_LINK  - reset link invite
  24, // GROUP_CHANGE_DESCRIPTION  - badlein tafseel
  25, // GROUP_CHANGE_RESTRICT     - tabdeel karein setting "edit info group"
  26, // GROUP_CHANGE_ANNOUNCE     - tabdeel karein setting "sirf admin bhejein paigham"
  27, // GROUP_PARTICIPANT_ADD     - member shamil kiya gaya
  28, // GROUP_PARTICIPANT_REMOVE  - member nikala gaya
  29, // GROUP_PARTICIPANT_PROMOTE - dijadiin admin
  30, // GROUP_PARTICIPANT_DEMOTE  - admin diturunin
  31, // GROUP_PARTICIPANT_INVITE - join ke zariye invite link
  32, // GROUP_PARTICIPANT_LEAVE - member bahir niklein khud
  71, // GROUP_PARTICIPANT_ADD_REQUEST_JOIN - approve join request
])

const DEFAULT_EMOJIS = ['🍓', '🔥', '✨', '🎉', '💥', '😎', '🌸', '⚡']

// ── Global config (nahi hai per-group) — disimpen file mein JSON Separate ──────────
const GLOBAL_CONF_PATH = path.join(process.cwd(), 'database', 'main', 'reactevent.global.json')

// Global conf abhi sirf nyimpen default emoji + default on hai banayein Group Naya
function getGlobalConf() {
  try {
    if (fs.existsSync(GLOBAL_CONF_PATH)) {
      return JSON.parse(fs.readFileSync(GLOBAL_CONF_PATH, 'utf8'))
    }
  } catch (e) {
    console.error('[reactevent] nakaam read karein global conf:', e.message)
  }
  return { enabled: true, emojis: [...DEFAULT_EMOJIS] }
}

function saveGlobalConf(conf) {
  try {
    fs.mkdirSync(path.dirname(GLOBAL_CONF_PATH), { recursive: true })
    fs.writeFileSync(GLOBAL_CONF_PATH, JSON.stringify(conf, null, 2))
  } catch (e) {
    console.error('[reactevent] nakaam save karein global conf:', e.message)
  }
}

// Read karein (ya banayein default) config reactevent banayein 1 group.
// Disimpen nempel di groups.json -> groups[jid].chat.reactevent (persisten).
// Default on hai banayein group naya ngikut niat "global" aakhri.
function getConf(jid) {
  const db = getDatabase()
  const group = db.getGroup(jid) || db.setGroup(jid)
  const chat = group.chat || {}

  if (!chat.reactevent) {
    const gconf = getGlobalConf()
    chat.reactevent = { enabled: gconf.enabled, emojis: [...DEFAULT_EMOJIS] }
    db.setGroup(jid, { chat })
  }

  return chat.reactevent
}

function saveConf(jid, conf) {
  const db = getDatabase()
  const group = db.getGroup(jid) || db.setGroup(jid)
  const chat = group.chat || {}
  chat.reactevent = conf
  db.setGroup(jid, { chat })
  db.markDirty('groups')
}

function pickEmoji(conf) {
  const list = conf.emojis?.length ? conf.emojis : DEFAULT_EMOJIS
  return list[Math.floor(Math.random() * list.length)]
}

// Action massal: paksa set on hai ke Sab group jo ho chuka maujood hai database mein,
// nahi peduli status pehle wala har ek kya.
function setAllGroups(enabled) {
  const db = getDatabase()
  const groups = db.getAllGroups() // <-- check karein dobara naam method aslinya database mein.js aap

  for (const jid of Object.keys(groups)) {
    const group = groups[jid]
    const chat = group.chat || {}
    chat.reactevent = {
      enabled,
      emojis: chat.reactevent?.emojis?.length ? chat.reactevent.emojis : [...DEFAULT_EMOJIS]
    }
    db.setGroup(jid, { chat })
  }
  db.markDirty('groups')

  // simpen bhi ke taur par default banayein group naya jo abhi nahi kabhi ke-init
  const gconf = getGlobalConf()
  gconf.enabled = enabled
  saveGlobalConf(gconf)
}

function reactEvent(sock) {
  sock.ev.on('messages.upsert', async ({ messages }) => {
    try {
      const m = messages[0]
      if (!m || m.messageStubType == null) return
      if (!GROUP_EVENT_STUBS.has(m.messageStubType)) return

      const jid = m.key.remoteJid
      const conf = getConf(jid)
      if (!conf.enabled) return

      await sock.sendMessage(jid, {
        react: { text: pickEmoji(conf), key: m.key }
      })
    } catch (e) {
      console.error('[reactevent]', e)
    }
  })
}

module.exports = reactEvent
module.exports.getConf = getConf
module.exports.saveConf = saveConf
module.exports.getGlobalConf = getGlobalConf
module.exports.saveGlobalConf = saveGlobalConf
module.exports.setAllGroups = setAllGroups
module.exports.DEFAULT_EMOJIS = DEFAULT_EMOJIS