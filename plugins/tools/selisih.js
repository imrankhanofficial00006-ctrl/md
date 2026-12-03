// cr: Abdul MD
const dates = require('../../lib/dates')

module.exports = {
  name: 'selisih',
  command: ['selisih', 'seliisihtanggal', 'datediff'],
  category: 'tools',
  desc: 'Selisih dua tareekh (saal, mahina, din)',
  usage: '<tgl1> <tgl2>',
  run: async ({ args, prefix, reply }) => {
    const a = dates.parse(args[0])
    const b = dates.parse(args[1])
    if (!a || !b) return reply(`Format: ${prefix}selisih <tgl-bln-saal> <tgl-bln-saal>\nMisaal: ${prefix}selisih 01-01-2020 17-08-2026`)
    const [from, to] = a.t <= b.t ? [a, b] : [b, a]
    const x = dates.ymd(from, to)
    const total = dates.days(from, to)
    await reply(
      [`📆 *SELISIH Tareekh*`, '', `${dates.fmt(from)}  →  ${dates.fmt(to)}`, '', `▬ *${x.y} Year ${x.m} Month ${x.d} din*`, `▬ Total: ${total.toLocaleString('id-ID')} din (${(total / 7).toFixed(1)} hafta)`].join('\n')
    )
  }
}
