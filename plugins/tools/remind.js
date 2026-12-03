// cr: Abdul MD
const { parseDuration, add, listOf, removeAt } = require('../../lib/scheduler')
const { formatUptime } = require('../../lib/utils')

const when = (at) =>
  new Date(at)
    .toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false })
    .replace(/(\d)\.(\d)/g, '$1:$2')

module.exports = {
  name: 'remind',
  command: ['remind', 'ingatkan', 'pengingat'],
  category: 'tools',
  desc: 'Reminder (bertahan agarche bot restart)',
  usage: '<10m|2j|1d> <paigham> | list | del <no>',
  run: async ({ from, sender, args, prefix, reply }) => {
    const sub = (args[0] || '').toLowerCase()

    if (sub === 'list' || sub === 'daftar') {
      const items = listOf(sender)
      if (!items.length) return reply('Abhi nahi maujood hai Reminder on.')
      return reply(
        ['*PENGINGAT AKTIF*', '', ...items.map((r, i) => `${i + 1}. ${r.text}\n   ⏰ ${when(r.at)} WIB (${formatUptime((r.at - Date.now()) / 1000)} dobara)`)].join('\n')
      )
    }

    if (sub === 'del' || sub === 'hapus') {
      const n = parseInt(args[1], 10)
      return reply(n && removeAt(sender, n) ? `Reminder #${n} delete kiya gaya.` : `Number ghalat hai. Dekhein list: ${prefix}remind list`)
    }

    const ms = parseDuration(sub)
    const text = args.slice(1).join(' ').trim()
    if (!ms || !text) {
      return reply(`Misaal:\n${prefix}remind 30m drink Medicine\n${prefix}remind 2j rapat\n${prefix}remind 1h30m cook Rice\n${prefix}remind list\n\nSatuan: s (second), m (minute), j/h (ghanta), d (din).`)
    }

    const res = add({ jid: from, user: sender, text, ms })
    if (res.error) return reply(res.error)
    await reply(`✅ Oke, main yaad dilayein par ${when(res.item.at)} WIB (${formatUptime(ms / 1000)} dobara).`)
  }
}
