// cr: Abdul MD
// Business calculator: margin, bechne ki qeemat, inflasi, ROI
const { panel, rp, num, parseMoney, parseNum } = require('../../lib/uitext')

module.exports = {
  name: 'bisnis',
  command: ['margin', 'sellprice', 'inflasi', 'roi'],
  category: 'tools',
  emoji: '💼',
  desc: 'Business calculator: margin & markup, bechne ki qeemat, inflasi, ROI',
  usage: '<angka...>',
  run: async ({ command, args, prefix, reply }) => {
    const bad = (ex) => reply(`Format ghalat hai.\nMisaal: ${prefix}${command} ${ex}\nSatuan: rb/k = thousand, jt = million, m = miliar.`)

    if (command === 'margin') {
      const modal = parseMoney(args[0])
      const jual = parseMoney(args[1])
      if (!(modal > 0) || !(jual > 0)) return bad('80rb 100rb (Capital, Price Sell karein)')
      const laba = jual - modal
      return reply(panel('MARGIN & MARKUP', [
        { head: '📝 *DATA*', lines: [`Capital (HPP) : ${rp(modal)}`, `Bechne ki qeemat : ${rp(jual)}`] },
        { head: '📈 *RESULT*', lines: [`${laba >= 0 ? 'Profit' : 'Loss'} per unit : *${rp(Math.abs(laba))}*`, `Margin (Profit ÷ bechne ki qeemat) : *${num((laba / jual) * 100)}%*`, `Markup (Profit ÷ Capital) : *${num((laba / modal) * 100)}%*`] }
      ], { tip: '💡 Margin calculated se Price Sell karein, markup se Capital.' }))
    }

    if (command === 'hargajual') {
      const modal = parseMoney(args[0])
      const p = parseNum(args[1])
      if (!(modal > 0) || p === null || p <= 0 || p >= 1000) return bad('100rb 30 (Capital, target Profit %)')
      const byMarkup = modal * (1 + p / 100)
      const byMargin = p < 100 ? modal / (1 - p / 100) : null
      return reply(panel('PRICE SELL KAREIN', [
        { head: '📝 *DATA*', lines: [`Capital : ${rp(modal)}`, `Target Profit : ${num(p)}%`] },
        { head: '💰 *PRICE SELL KAREIN*', lines: [`Ke sath markup ${num(p)}% (se Capital) : *${rp(byMarkup)}*`, byMargin && `Ke sath margin ${num(p)}% (se bechne ki qeemat) : *${rp(byMargin)}*`].filter(Boolean) }
      ], { tip: '💡 Select karein galat ek Method calculating Profit, mat dicampur.' }))
    }

    if (command === 'inflasi') {
      const harga = parseMoney(args[0])
      const r = parseNum(args[1])
      const y = parseNum(args[2])
      if (!(harga > 0) || r === null || r < -50 || r > 100 || !Number.isInteger(y) || y < 1 || y > 100) return bad('100jt 5 10 (Price abhi, inflasi %/tahun, Year)')
      const f = harga * (1 + r / 100) ** y
      return reply(panel('PROYEKSI INFLASI', [
        { head: '📝 *DATA*', lines: [`Qeemat abhi : ${rp(harga)}`, `Inflasi : ${num(r)}% per saal`, `Jangka waqt : ${y} Year`] },
        { head: '📈 *RESULT*', lines: [`Qeemat mein Period samne : *${rp(f)}*`, `Up : ${rp(f - harga)} (${num((f / harga - 1) * 100)}%)`, `Power khareedein ${rp(harga)} baad mein setara : ${rp(harga / (1 + r / 100) ** y)} din ye`] }
      ], { tip: '💡 Perkiraan simple ke sath inflasi Fixed har Year.' }))
    }

    // roi
    const modal = parseMoney(args[0])
    const akhir = parseMoney(args[1])
    const th = args[2] === undefined ? null : parseNum(args[2])
    if (!(modal > 0) || akhir === null || (args[2] !== undefined && !(th > 0 && th <= 100))) return bad('10jt 15jt 2 (Capital, score end, [purana Year])')
    const gain = akhir - modal
    const lines = [`Capital : ${rp(modal)}`, `Score end : ${rp(akhir)}`, `${gain >= 0 ? 'Profit' : 'Loss'} : ${rp(Math.abs(gain))}`, `*ROI : ${gain >= 0 ? '+' : ''}${num((gain / modal) * 100)}%*`]
    if (th && akhir > 0) lines.push(`Per saal (CAGR) : *${num(((akhir / modal) ** (1 / th) - 1) * 100)}%* dauran ${num(th)} Year`)
    return reply(panel('ROI INVESTASI', [{ head: '📊 *RESULT*', lines }], { tip: '💡 ROI = (score end − Capital) ÷ Capital. CAGR = average pertumbuhan per Year.' }))
  }
}
