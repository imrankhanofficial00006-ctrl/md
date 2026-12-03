// cr: Abdul MD
// .autogc — Schedule kholein-band karein group automatic har din (WIB)
const gg = require('../../lib/groupguard')
const { panel } = require('../../lib/uitext')

const parseTime = (raw) => {
  const m = String(raw || '').match(/^(\d{1,2})[:.](\d{2})$/)
  if (!m) return null
  const h = Number(m[1])
  const mi = Number(m[2])
  return h <= 23 && mi <= 59 ? `${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}` : null
}

module.exports = {
  name: 'autogc',
  command: ['autogc', 'jadwalgc', 'autoclose'],
  category: 'group',
  emoji: '⏰',
  desc: 'Schedule kholein-band karein group automatic har din (WIB)',
  usage: 'band karein 22:00 kholein 06:00 | off | status',
  group: true,
  admin: true,
  run: async ({ sock, from, args, prefix, reply }) => {
    const g = gg.cfg(from)
    const a = g.auto
    const sub = (args[0] || 'status').toLowerCase()

    if (sub === 'off' || sub === 'hapus' || sub === 'reset') {
      g.auto = { open: null, close: null, lastOpen: '', lastClose: '' }
      gg.save()
      return reply('Schedule kholein-band karein automatic delete kiya gaya.')
    }

    if (['tutup', 'close', 'open karein', 'open'].includes(sub)) {
      const set = {}
      for (let i = 0; i < args.length; i += 2) {
        const key = String(args[i]).toLowerCase()
        const kind = ['tutup', 'close'].includes(key) ? 'close' : ['buka', 'open'].includes(key) ? 'open' : null
        const t = parseTime(args[i + 1])
        if (!kind || !t) return reply(`Format ghalat hai.\nMisaal: ${prefix}autogc band karein 22:00 kholein 06:00\nYa ghalat ek: ${prefix}autogc band karein 22:00`)
        set[kind] = t
      }
      if (set.close) a.close = set.close
      if (set.open) a.open = set.open
      a.lastClose = ''
      a.lastOpen = ''
      gg.save()
      const meta = await sock.groupMetadata(from)
      const botAdmin = gg.botIsAdmin(sock, meta)
      return reply(`✅ Schedule save hota hai.\nClose karein : ${a.close ? a.close + ' WIB' : '-'}\nOpen karein : ${a.open ? a.open + ' WIB' : '-'}${botAdmin ? '' : '\n⚠️ Jadikan bot admin taake Schedule sakta walking.'}`)
    }

    await reply(
      panel('SCHEDULE OPEN KAREIN-CLOSE KAREIN', [
        { head: '⏰ *SCHEDULE IS WAQT*', lines: [`Band karein : ${a.close ? a.close + ' WIB' : '-'}`, `Kholein : ${a.open ? a.open + ' WIB' : '-'}`] },
        { head: '📖 *COMMAND*', lines: [`${prefix}autogc band karein 22:00 kholein 06:00`, `${prefix}autogc band karein 23:30  (sirf band karein)`, `${prefix}autogc off (delete karein Schedule)`] }
      ], { tip: '💡 Jam WIB. Bot zaroori admin. Schedule Fixed Road agarche bot restart.' })
    )
  }
}
