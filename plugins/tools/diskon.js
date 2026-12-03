// cr: Abdul MD
const { rp, parseAmount } = require('../../lib/game')

module.exports = {
  name: 'diskon',
  command: ['diskon', 'discount'],
  category: 'tools',
  desc: 'Calculate karein qeemat baad Discount (sakta hai Discount bertingkat)',
  usage: '<qeemat> <diskon%> [diskon2%]',
  run: async ({ args, prefix, reply }) => {
    const price = parseAmount(args[0], null)
    const percents = args.slice(1).map((a) => Number(String(a).replace('%', '').replace(',', '.')))
    if (!price || !percents.length || percents.some((p) => !(p >= 0 && p <= 100))) {
      return reply(`Format: ${prefix}Discount <qeemat> <diskon%> [diskon2%]\nMisaal: ${prefix}Discount 250000 30\nBertingkat: ${prefix}Discount 1jt 20 10`)
    }
    let final = price
    const steps = percents.map((p) => {
      const cut = final * (p / 100)
      final -= cut
      return `• Discount ${p}% : -${rp(cut)} → ${rp(final)}`
    })
    const saved = price - final
    await reply(
      ['*KALKULATOR DISKON*', '', `▬ *Qeemat start:* ${rp(price)}`, ...steps, '', `▬ *Qeemat end:* ${rp(final)}`, `▬ *Hemat:* ${rp(saved)} (${((saved / price) * 100).toFixed(1)}%)`].join('\n')
    )
  }
}
