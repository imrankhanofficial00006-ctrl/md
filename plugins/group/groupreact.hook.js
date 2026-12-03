// cr: Abdul MD
// group/groupreact — Reaction automatic waqt member dakhil hon / bahir niklein group.
// Note TEKNIS: Notification System "X shamil kiya gaya/bahir niklein" processed Baileys taur par internal aur Sirf bahir niklein
// ke zariye event 'group-participants.update' (sama jaise feature welcome/leave default mein lib/groups.js) — nahi hai
// ke zariye 'paighamat.upsert', aur event wo nahi le kar ja raha hai ID paigham WA ke liye direaksi seedha. Toh yahan bot
// bhej raha Notification singkatnya khud phir me-Reaction paigham wo khud (nahi hai mereaksi Notification default WA).
// Switch: .joinreact on|off  /  .leavereact on|off (default ON, save hota hai mein settings.json ka bot).
const fs = require('fs')
const path = require('path')
const { userOf, isBot } = require('../../lib/utils')

const SETTINGS_FILE = path.join(__dirname, '..', '..', 'settings.json')
const JOIN_EMOJI = ['👋', '🎉', '💗']
const LEAVE_EMOJI = ['😢', '👋', '🚶‍♂️']
const pick = (a) => a[Math.floor(Math.random() * a.length)]

function readSettings() {
  try { return JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8')) } catch { return {} }
}

async function onParticipants(sock, ev) {
  const { id, participants, action } = ev || {}
  if (!id || (action !== 'add' && action !== 'remove')) return
  const isJoin = action === 'add'
  const s = readSettings()
  if ((isJoin ? s.joinReact : s.leaveReact) === false) return

  for (const p of participants || []) {
    const jid = typeof p === 'string' ? p : p?.id || p?.jid
    if (!jid || isBot(sock, jid)) continue
    try {
      const sent = await sock.sendMessage(id, { text: `${isJoin ? '👋 Khush Aamdeed' : '🚶 Allah Hafiz'} @${userOf(jid)}`, mentions: [jid] })
      if (sent?.key) {
        await sock.sendMessage(id, { react: { text: pick(isJoin ? JOIN_EMOJI : LEAVE_EMOJI), key: sent.key } }).catch(() => {})
      }
    } catch (err) {
      console.log('[GROUP AUTO REACT]', err?.message || err)
    }
  }
}

module.exports = {
  hook: true,
  name: 'groupreact',
  // dipanggil bot.js ke liye har event 'group-participants.update' (dekhein sock.ev.on Bot mein.js)
  onParticipants: async (sock, ev) => onParticipants(sock, ev)
}
