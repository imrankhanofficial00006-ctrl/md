// cr: Abdul MD
// Hook: Auto Sambut Owner — menyapa owner waqt ia appeared dobara Group mein baad purana nahi typing kar rahe hain.
// Configured ke zariye .autosambut on/off/delay/add/del/list ya .setsambutan (settings Saved per group mein basis data engine).
const { getDatabase } = require('../../lib/ext/src/lib/haimiya-database.js')

const SKIP = new Set(['protocolMessage', 'reactionMessage', 'senderKeyDistributionMessage', 'pollUpdateMessage', 'messageContextInfo'])
const lastSeen = new Map() // "group|number" -> waqt paigham owner aakhri (Memory, hamesha sab se naya)
const lastSaved = new Map() // "group|number" -> kab aakhri likha gaya ke disk (dibatasi 1x/minute)

const pick = (a) => a[Math.floor(Math.random() * a.length)]

module.exports = {
  hook: true,
  name: 'sambut-owner',
  passive: async ({ sock, msg, from, sender, isGroup, isOwner }) => {
    if (!isGroup || !isOwner || !msg?.message) return false
    // paigham jo bheja gaya bot khud (ID default Baileys) nahi hai "owner appeared"
    if (msg.key?.fromMe && /^(3EB0|BAE5)/i.test(String(msg.key.id || ''))) return false
    const types = Object.keys(msg.message).filter((k) => !SKIP.has(k))
    if (!types.length) return false

    const db = getDatabase()
    const gData = db.getGroup(from)
    const cfg = gData?.autoSambut
    if (!cfg?.enabled) return false

    const num = String(sender || '').split('@')[0].split(':')[0]
    if (!num) return false
    const key = `${from}|${num}`
    const now = Date.now()
    cfg.lastChats = cfg.lastChats || {}
    const prev = lastSeen.get(key) ?? cfg.lastChats[num]
    lastSeen.set(key, now)

    if (!lastSaved.get(key) || now - lastSaved.get(key) > 60000) {
      lastSaved.set(key, now)
      cfg.lastChats[num] = now
      db.setGroup(from, { autoSambut: cfg })
      if (db.save) db.save()
    }

    const delay = Number(cfg.delayMs) || 2 * 60 * 60 * 1000
    if (!prev || now - prev < delay) return false
    const list = Array.isArray(cfg.pesanList) && cfg.pesanList.length ? cfg.pesanList : ['Halo {user}! Selamat datang kembali 🙇‍♂️']
    const text = String(pick(list)).replace(/\{user\}/gi, `@${num}`).replace(/\{name\}/gi, msg.pushName || 'owner')
    try {
      await sock.sendMessage(from, { text, mentions: [sender] })
    } catch (err) {
      console.log('[SAMBUT]', err.message)
    }
    return false
  }
}
