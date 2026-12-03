// cr: Abdul MD
// Kalkulator ketenagakerjaan & Gold: THR, lembur, karat Gold
const { panel, rp, num, parseMoney, parseNum } = require('../../lib/uitext')

// calculate karein kelipatan upah sejam. tiers = [[ghanta mein level ye, pengali], ...] (level aakhri baghair limit)
function overtime(hours, tiers) {
  let left = hours
  let mult = 0
  const detail = []
  tiers.forEach(([cap, m], i) => {
    const h = i === tiers.length - 1 ? left : Math.min(left, cap)
    if (h > 0) {
      mult += h * m
      detail.push({ h, m })
      left -= h
    }
  })
  return { mult, detail }
}

const MODES = {
  kerja: ['hari kerja biasa', [[1, 1.5], [Infinity, 2]]],
  libur6: ['hari libur (6 hari kerja/minggu)', [[7, 2], [1, 3], [Infinity, 4]]],
  libur5: ['hari libur (5 hari kerja/minggu)', [[8, 2], [1, 3], [Infinity, 4]]]
}

module.exports = {
  name: 'kerja',
  command: ['thr', 'lembur', 'karat'],
  category: 'tools',
  emoji: '👷',
  desc: 'Kalkulator THR, upah lembur, aur kadar Gold (karat)',
  usage: 'thr <gaji> <masa kerja bln> | lembur <gaji> <ghanta> [libur6|libur5] | karat <K> [gram]',
  run: async ({ command, args, prefix, reply }) => {
    const bad = (ex) => reply(`Format ghalat hai.\nMisaal: ${prefix}${command} ${ex}`)

    if (command === 'thr') {
      const gaji = parseMoney(args[0])
      const m = String(args[1] || '').toLowerCase().match(/^(\d+(?:[.,]\d+)?)(th|tahun|bln|bulan)?$/)
      if (!(gaji > 0) || !m) return bad('5jt 8 (Salary+tunjangan Fixed, Period Work mein Month; "2th" = 2 Year)')
      const bulan = parseNum(m[1]) * (/^t/.test(m[2] || '') ? 12 : 1)
      if (bulan < 1) return reply('THR given ke liye Worker ke sath Period Work Min 1 mahina lagatar-menerus.')
      const thr = bulan >= 12 ? gaji : (bulan / 12) * gaji
      return reply(panel('CALCULATE KAREIN THR', [
        { head: '📝 *DATA*', lines: [`Upah per mahina : ${rp(gaji)}`, `Period Work : ${num(bulan, 1)} Month`] },
        { head: '🎁 *RESULT*', lines: [bulan >= 12 ? 'Formula : Period Work ≥ 12 Month → 1 Month upah' : `Formula : Period Work ÷ 12 × 1 mahina upah (${num(bulan, 1)}/12)`, `*THR : ${rp(thr)}*`] }
      ], { tip: '💡 Upah = Salary pokok + tunjangan Fixed. Acuan: Rules THR keagamaan Worker (PP 36/2021). Check karein kebijakan perusahaanmu.' }))
    }

    if (command === 'lembur') {
      const gaji = parseMoney(args[0])
      const jam = parseNum(args[1])
      const mode = (args[2] || 'Work').toLowerCase()
      if (!(gaji > 0) || jam === null || !(jam > 0 && jam <= 24) || !MODES[mode]) return bad('8650000 3 (Salary sebulan, jam lembur; add karein libur6 / libur5 ke liye Day Holiday)')
      const sejam = gaji / 173
      const { mult, detail } = overtime(jam, MODES[mode][1])
      return reply(panel('UPAH LEMBUR', [
        { head: '📝 *DATA*', lines: [`Upah sebulan : ${rp(gaji)}`, `Upah sejam (1/173) : ${rp(sejam)}`, `Lembur : ${num(jam, 2)} ghanta par ${MODES[mode][0]}`] },
        { head: '⏱️ *PERINCIAN*', lines: detail.map((d) => `${num(d.h, 2)} ghanta × ${num(d.m, 1)} = ${num(d.h * d.m, 2)} ghanta upah`) },
        { head: '💰 *RESULT*', lines: [`Total pengali : ${num(mult, 2)} × upah sejam`, `*Upah lembur : ${rp(mult * sejam)}*`] }
      ], { tip: '💡 Formula General Kepmenakertrans 102/2004 (upah sejam = 1/173 upah sebulan). Perjanjian Work sakta different.' }))
    }

    // karat
    const k = parseNum(args[0])
    const gram = args[1] === undefined ? null : parseNum(args[1])
    if (k === null || k <= 0 || k > 24 || (args[1] !== undefined && !(gram > 0))) return bad('18 ya 22 10 (karat, [bhaari gram])')
    const pure = k / 24
    const lines = [`${num(k, 1)} karat = *${num(pure * 100, 2)}%* Gold murni`, `Kadar campuran doosra : ${num((1 - pure) * 100, 2)}%`]
    if (gram) lines.push(`${num(gram, 2)} gram Gold ${num(k, 1)}K mengandung *${num(gram * pure, 3)} gram* Gold murni (24K)`)
    return reply(panel('KADAR GOLD', [
      { head: '🪙 *RESULT*', lines },
      { head: '📋 *KARAT GENERAL*', lines: [24, 22, 18, 14, 10, 9].map((x) => `${x}K = ${num((x / 24) * 100, 1)}%`), plain: false }
    ], { tip: '💡 Mein pasaran, Gold 24K normal kaha jata hai 99,9% (nahi exact 100%).' }))
  }
}
module.exports.overtime = overtime
