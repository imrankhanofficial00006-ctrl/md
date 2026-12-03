// cr: Abdul MD
// .tabungan — simulasi tabungan/investasi Flower majemuk (calculate karein nateeja ya setoran jo needed)
const { panel, rp, num, parseMoney, parseNum } = require('../../lib/uitext')

module.exports = {
  name: 'tabungan',
  command: ['tabungan', 'nabung', 'bungamajemuk', 'compound'],
  category: 'tools',
  emoji: '🐷',
  desc: 'Simulasi tabungan/investasi Flower majemuk & target nabung',
  usage: '<setoran/bln> <bunga %/thn> <saal> [start] | target <jumlah> <bunga> <saal> [start]',
  run: async ({ args, prefix, reply }) => {
    const help = () =>
      reply(
        panel('SIMULASI TABUNGAN', [
          { head: '📖 *CALCULATE KAREIN RESULT*', lines: [`${prefix}tabungan <setoran/bln> <bunga %/thn> <saal> [Capital start]`, `Misaal: ${prefix}tabungan 500rb 6 10`, `Misaal: ${prefix}tabungan 1jt 5 15 10jt`] },
          { head: '🎯 *CALCULATE KAREIN TARGET*', lines: [`${prefix}tabungan target <jumlah> <bunga %/thn> <saal> [Capital start]`, `Misaal: ${prefix}tabungan target 100jt 6 5`] }
        ], { tip: '💡 Satuan: rb/k = thousand, jt = million, m = miliar. Flower calculated majemuk Monthly.' })
      )
    const target = (args[0] || '').toLowerCase() === 'target'
    const a = target ? args.slice(1) : args
    const amount = parseMoney(a[0])
    const rate = parseNum(a[1])
    const years = parseNum(a[2])
    const init = a[3] === undefined ? 0 : parseMoney(a[3])
    if (amount === null || rate === null || years === null || init === null) return help()
    if (!(amount > 0) || !(rate >= 0 && rate <= 100) || !(years >= 1 && years <= 60) || !Number.isInteger(years)) {
      return reply('Score nahi dakhil hon akal. Ketentuan: Amount > 0, Flower 0-100 %/saal, purana 1-60 saal (bilangan round).')
    }
    const n = years * 12
    const r = rate / 100 / 12
    const grow = Math.pow(1 + r, n)
    const annuity = r === 0 ? n : (grow - 1) / r // faktor score end setoran Monthly

    if (target) {
      const need = (amount - init * grow) / annuity
      if (need <= 0) return reply(`Capital start ${rp(init)} sirf ho chuka sirf mencapai ${rp(amount)} mein ${years} saal. 🎉`)
      const put = need * n
      return reply(
        panel('TARGET NABUNG', [
          { head: '🎯 *TARGET*', lines: [`Target : ${rp(amount)}`, `Jangka waqt : ${years} saal (${n} mahina)`, `Flower : ${num(rate)} % per saal`, init ? `Capital start : ${rp(init)}` : null].filter(Boolean) },
          { head: '💰 *JO ZAROORI DEPOSITED*', lines: [`*Per mahina : ${rp(need)}*`, `Total setoran : ${rp(put + init)}`, `Flower jo mila : ${rp(amount - put - init)}`] }
        ], { tip: '💡 Ilustrasi, abhi nahi memperhitungkan pajak Flower, Fee, aur inflasi.' })
      )
    }

    const fv = init * grow + amount * annuity
    const deposits = init + amount * n
    await reply(
      panel('SIMULASI TABUNGAN', [
        { head: '📝 *INPUT*', lines: [`Setoran per mahina : ${rp(amount)}`, `Flower : ${num(rate)} % per saal`, `Jangka waqt : ${years} saal (${n} mahina)`, init ? `Capital start : ${rp(init)}` : null].filter(Boolean) },
        { head: '📈 *RESULT*', lines: [`Total setoran : ${rp(deposits)}`, `Flower jo mila : ${rp(fv - deposits)}`, `*Balance end : ${rp(fv)}*`] }
      ], { tip: '💡 Ilustrasi, abhi nahi memperhitungkan pajak Flower, Fee, aur inflasi.' })
    )
  }
}
