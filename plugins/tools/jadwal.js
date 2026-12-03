// cr: Abdul MD
// .jadwal — Schedule Private (kuliah/School/Activity) per user
const { createStore } = require('../../lib/store')
const { userOf } = require('../../lib/utils')
const { panel } = require('../../lib/uitext')

const store = createStore('Schedule', { users: {} })
const DAYS = ['Senin', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Minggu'] // 1..7
const ALIAS = { senin: 1, selasa: 2, rabu: 3, kamis: 4, jumat: 5, "jum'at": 5, sabtu: 6, minggu: 7, ahad: 7, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6, sun: 7 }
const MAX = 60

// 1..7 (Monday..Hafta) ke mutabiq WIB; offset=1 ke liye kal
function dayNow(offset = 0) {
  const w = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Jakarta', weekday: 'short' }).format(new Date())
  const base = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 }[w]
  return ((base - 1 + offset) % 7) + 1
}

function parseTime(raw) {
  const m = String(raw || '').match(/^(\d{1,2})[:.](\d{2})$/)
  if (!m) return null
  const h = Number(m[1])
  const mi = Number(m[2])
  return h <= 23 && mi <= 59 ? `${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}` : null
}

const sorted = (list) => [...list].sort((a, b) => a.day - b.day || a.time.localeCompare(b.time))

module.exports = {
  name: 'jadwal',
  command: ['schedule', 'jadwalku'],
  category: 'tools',
  emoji: '🗓️',
  desc: 'Schedule Private: add karein, dekhein din ye/kal/sab, delete karein',
  usage: '[kal|sab|<din>] | add <din> <ghanta> <kegiatan> | del <no> | reset',
  run: async ({ sender, args, prefix, reply }) => {
    const me = userOf(sender)
    const list = (store.data.users[me] ||= [])
    const sub = (args[0] || '').toLowerCase()

    // ---- add karein
    if (['add', 'add karein', 'set'].includes(sub)) {
      const day = ALIAS[(args[1] || '').toLowerCase()]
      const time = parseTime(args[2])
      const title = args.slice(3).join(' ').trim()
      if (!day || !time || !title) {
        return reply(`Format: ${prefix}Schedule add <din> <ghanta> <kegiatan>\nMisaal: ${prefix}Schedule add Monday 08:00 Kuliah Math`)
      }
      if (title.length > 80) return reply('Naam Activity Max 80 Character.')
      if (list.length >= MAX) return reply(`Schedule bhara hua (Max ${MAX}). Delete karein kuch hissa pehle ke sath ${prefix}Schedule del <no>.`)
      list.push({ day, time, title })
      store.save()
      return reply(`✅ Shamil kiya gaya: *${DAYS[day - 1]} ${time}* — ${title}\nDekhein sab: ${prefix}Schedule sab`)
    }

    // ---- delete karein
    if (['del', 'delete karein', 'delete', 'rm'].includes(sub)) {
      const all = sorted(list)
      const n = parseInt(args[1], 10)
      if (!(n >= 1 && n <= all.length)) return reply(`Number nahi maujood hai. Dekhein number ke zariye ${prefix}Schedule sab, phir ${prefix}Schedule del <no>.`)
      const gone = all[n - 1]
      list.splice(list.indexOf(gone), 1)
      store.save()
      return reply(`🗑️ Delete kiya gaya: *${DAYS[gone.day - 1]} ${gone.time}* — ${gone.title}`)
    }

    if (sub === 'reset') {
      if ((args[1] || '').toLowerCase() !== 'ya') return reply(`Ye hoga delete kar raha ${list.length} jadwalmu. Type karein *${prefix}Schedule reset ya* ke liye continue kar raha hai.`)
      store.data.users[me] = []
      store.save()
      return reply('Sab jadwalmu delete kiya gaya.')
    }

    // ---- dekhein
    if (!list.length) {
      return reply(panel('SCHEDULE MAIN', [{ head: '📖 *ABHI MAUJOOD NAHI HAI SCHEDULE*', lines: [`Add karein : ${prefix}Schedule add Monday 08:00 Kuliah`, `Din ye : ${prefix}Schedule`, `Kal : ${prefix}Schedule kal`, `Sab : ${prefix}Schedule sab`, `Delete karein : ${prefix}Schedule del <no>`] }]))
    }
    const all = sorted(list)
    const idx = new Map(all.map((x, i) => [x, i + 1]))
    const line = (x) => `${idx.get(x)}. ${x.time} • ${x.title}`

    let days
    let title = 'SCHEDULE MAIN'
    if (sub === 'semua' || sub === 'all' || sub === 'minggu-ini') days = [1, 2, 3, 4, 5, 6, 7]
    else if (sub === 'besok') days = [dayNow(1)]
    else if (ALIAS[sub]) days = [ALIAS[sub]]
    else days = [dayNow(0)]
    if (days.length === 1) title = sub === 'besok' ? 'SCHEDULE KAL' : ALIAS[sub] ? `SCHEDULE ${DAYS[days[0] - 1].toUpperCase()}` : 'SCHEDULE AAJ'

    const sections = days
      .map((d) => ({ head: `🗓️ *${DAYS[d - 1].toUpperCase()}*`, lines: all.filter((x) => x.day === d).map(line) }))
      .filter((s) => s.lines.length)
    if (!sections.length) return reply(`Nahi maujood hai Schedule ke liye ${days.length === 1 ? DAYS[days[0] - 1] : 'Week ye'}. 🎉\nAdd karein: ${prefix}Schedule add <din> <ghanta> <kegiatan>`)
    await reply(panel(title, sections, { tip: `💡 ${prefix}Schedule add • ${prefix}Schedule del <no> • ${prefix}Schedule sab` }))
  }
}
