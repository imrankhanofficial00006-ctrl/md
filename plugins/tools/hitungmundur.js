// cr: Abdul MD
const dates = require('../../lib/dates')

module.exports = {
  name: 'hitungmundur',
  command: ['hitungmundur', 'countdown', 'berapahari'],
  category: 'tools',
  desc: 'Calculate karein kitna din dobara / jab se ek tareekh',
  usage: '<tgl-bln-tahun>',
  run: async ({ args, prefix, reply }) => {
    const t = dates.parse(args.join(' '))
    if (!t) return reply(`Format: ${prefix}hitungmundur <tgl-bln-saal>\nMisaal: ${prefix}hitungmundur 17-08-2027`)
    const now = dates.todayWib()
    const diff = dates.days(now, t)
    const [a, b] = diff >= 0 ? [now, t] : [t, now]
    const x = dates.ymd(a, b)
    const detail = `${x.y ? `${x.y} Year ` : ''}${x.m ? `${x.m} Month ` : ''}${x.d || (!x.y && !x.m) ? `${x.d} Day` : ''}`.trim()
    await reply(
      [`⏳ *${dates.fmt(t)}*`, '', diff === 0 ? '🎉 Aaj!' : diff > 0 ? `▬ *${diff} din dobara*` : `▬ *${-diff} din jo phir*`, `▬ ${detail}`, diff !== 0 ? `▬ ≈ ${(Math.abs(diff) / 7).toFixed(1)} Week` : ''].filter(Boolean).join('\n')
    )
  }
}
