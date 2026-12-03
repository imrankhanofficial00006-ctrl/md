// cr: Abdul MD
// .lembur <gaji sebulan> <ghanta> [Work|libur5|libur6] calculate karein upah lembur (Kepmenaker 102/2004: upah sejam = 1/173 upah sebulan)
import { asisten as K } from '../../lib/core/data.js'
import { B } from '../../lib/core/data.js'
import { fromSpec } from '../../lib/platform/wa.js'
// har segmen: [limit ghanta kumulatif, pengali]. Din Work: ghanta 1 = 1,5×, ghanta 2+ = 2×.
// Din Holiday (5 din Work/hafta): 8 ghanta pehla 2×, ghanta ke-9 3×, ke-10 wagera 4×. Din Holiday (6 din Work/hafta): 7 ghanta pehla 2×, ghanta ke-8 3×, ke-9 wagera 4×.
const MODE = {
  kerja:  { nama: 'Day Work normal', seg: [[1, 1.5], [Infinity, 2]] },
  libur5: { nama: 'Day Holiday (System 5 Day Work)', seg: [[8, 2], [9, 3], [Infinity, 4]] },
  libur6: { nama: 'Day Holiday (System 6 Day Work)', seg: [[7, 2], [8, 3], [Infinity, 4]] },
}
const ALIAS = { biasa: 'Work', hk: 'Work', libur: 'libur5', libur5hk: 'libur5', libur6hk: 'libur6', '5hk': 'libur5', '6hk': 'libur6' }
const num = (n) => String(Math.round(n * 100) / 100).replace('.', ',')
function hitung(gaji, jam, modeKey) {
  const upahJam = gaji / 173, rows = []; let from = 0, total = 0
  for (const [lim, mult] of MODE[modeKey].seg) {
    if (from >= jam) break
    const h = Math.min(jam, lim) - from; if (h <= 0) { from = lim; continue }
    const nominal = h * mult * upahJam; rows.push({ h, mult, nominal }); total += nominal; from = lim
  }
  return { upahJam, rows, total }
}
const spec = {
  name: 'lembur', alias: [], category: 'asisten', noLimit: true, cmds: ['lembur'],
  desc: 'Calculate karein upah lembur: din Work ya din Holiday (5/6 din Work), Formula 1/173 upah sebulan',
  hitung, MODE,
  run: async ({ args, prefix, reply }) => {
    const p = prefix + 'lembur', a = args.map(x => String(x).toLowerCase()); let modeKey = 'Work'
    const rest = a.filter(x => { const k = ALIAS[x] || x; if (MODE[k]) { modeKey = k; return false } return true })
    const gaji = K.parseNominal(rest[0]), jam = parseFloat(String(rest[1] || '').replace(',', '.'))
    if (!(gaji > 0) || !(jam > 0)) return reply(`${B('UPAH LEMBUR')}\nFormat: ${p} <upah sebulan> <ghanta lembur> [Work|libur5|libur6]\nMisaal: ${p} 5jt 3\n        ${p} 6,5jt 10 libur5\n_Upah sebulan = Salary pokok + tunjangan Fixed. Baghair mode = din Work normal._`)
    if (jam > 24) return reply('Ghanta lembur nahi dakhil hon akal (Max 24 ghanta mein sehari).')
    const r = hitung(gaji, jam, modeKey)
    let t = `☾ ${B('UPAH LEMBUR')}\n${MODE[modeKey].nama}\n\n${B('Upah sebulan')} : ${K.rupiah(gaji)}\n${B('Upah sejam')}   : ${K.rupiah(r.upahJam)} (1/173)\n${B('Lembur')}       : ${num(jam)} ghanta\n\n`
    for (const x of r.rows) t += `• ${num(x.h)} ghanta × ${num(x.mult)} = ${K.rupiah(x.nominal)}\n`
    t += `\n${B('Total lembur')} : *${K.rupiah(r.total)}*\n\n_Acuan: Kepmenaker 102/2004, dipertahankan PP 35/2021 (Max. 4 ghanta/din aur 18 ghanta/hafta). Perjanjian Work ya qawaneen Company sakta hai de raha hai tarif zyada ooncha; nateeja ye perkiraan, nahi hai keputusan Law._`
    return reply(t)
  },
}

export default fromSpec(spec)
