// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 *
 * .absen — absen Daily Group mein (streak berlanjut agar absen har roz, zona WIB)
 * .topabsen — 10 streak Highest is Group mein
 * Data: lib/database/absen.json
 */
'use strict'
const fs = require('fs')
const path = require('path')

const FILE = path.join(__dirname, '..', '..', 'lib', 'database', 'absen.json')
let db = null
const load = () => {
  if (db) return db
  try { db = JSON.parse(fs.readFileSync(FILE, 'utf8')) } catch { db = {} }
  return db
}
const save = () => {
  try {
    fs.mkdirSync(path.dirname(FILE), { recursive: true })
    fs.writeFileSync(FILE + '.tmp', JSON.stringify(db))
    fs.renameSync(FILE + '.tmp', FILE)
  } catch (e) { console.error('[ABSEN] nakaam save karein:', e.message) }
}

// tareekh WIB (UTC+7) 'YYYY-MM-DD'
const wibDate = (t = Date.now()) => new Date(t + 7 * 3600e3).toISOString().slice(0, 10)
const dayDiff = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5)
const numOf = (jid) => String(jid || '').split('@')[0].split(':')[0]
const MILESTONE = [3, 7, 14, 30, 60, 100, 365]

let handler = async (m, { command, Reply, KUREZA }) => {
  if (!m.isGroup) return Reply(global.mess?.group || 'Ye Feature sirf Group mein chal sakta hai.')
  const all = load()
  const g = (all[m.chat] ||= {})
  const cmd = String(command).toLowerCase()

  if (cmd === 'topabsen') {
    const top = Object.entries(g).sort((a, b) => b[1].streak - a[1].streak || b[1].total - a[1].total).slice(0, 10)
    if (!top.length) return Reply('Abhi maujood nahi hai jo absen is Group mein. Start karein ke sath *.absen*')
    return KUREZA.sendMessage(m.chat, {
      text: `📅 *TOP STREAK ABSEN*\n\n${top.map(([id, u], i) => `${i + 1}. @${id} — 🔥 ${u.streak} Day (total ${u.total}x)`).join('\n')}`,
      mentions: top.map(([, u]) => u.jid)
    }, { quoted: m })
  }

  const me = numOf(m.sender)
  const today = wibDate()
  const u = (g[me] ||= { streak: 0, total: 0, last: null, best: 0, jid: m.sender })
  u.jid = m.sender
  if (u.last === today) return Reply(`Aap ho chuka absen din ye ✅\n🔥 Streak: ${u.streak} Day`)

  u.streak = u.last && dayDiff(u.last, today) === 1 ? u.streak + 1 : 1
  u.last = today
  u.total++
  u.best = Math.max(u.best, u.streak)
  save()

  const next = MILESTONE.find((d) => d > u.streak)
  const hit = MILESTONE.includes(u.streak)
  return KUREZA.sendMessage(m.chat, {
    text: `╭─▣「 *ABSEN DAILY* 」▣─╮\n┃ 👤 @${me}\n┃ 🔥 Streak : ${u.streak} din\n┃ 🏅 Best: ${u.best} din\n┃ 📆 Total  : ${u.total}x\n╰─────────────➤` +
      (hit ? `\n🎉 *Streak din ke-${u.streak}!*` : '') +
      (next ? `\n\n_Target agla / Next: din ke-${next} (${next - u.streak} din dobara)_` : '') +
      `\n\n© Kureza MD`,
    mentions: [m.sender]
  }, { quoted: m })
}

handler.command = ['absen', 'topabsen']
handler.help = ['absen', 'topabsen']
handler.tags = ['group']
handler._internals = { wibDate, dayDiff, load }

module.exports = handler
