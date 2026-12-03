// cr: Abdul MD
// Simulasi cicilan: flat / anuitas
import { asisten as K } from '../../lib/core/data.js'
import { B } from '../../lib/core/data.js'
import { fromSpec } from '../../lib/platform/wa.js'
const spec = {
  name: 'cicilan', alias: [], category: 'asisten', noLimit: true, cmds: ['cicilan'],
  desc: 'Simulasi cicilan/kredit: Flower flat ya anuitas (efektif)',
  run: async ({ args, prefix, reply }) => {
    const P = K.parseNominal(args[0]), rate = parseFloat(args[1]), n = parseInt(args[2], 10), mode = (args[3] || 'anuitas').toLowerCase()
    if (!(P > 0) || !(rate >= 0) || !(n >= 1) || n > 600 || !['flat', 'anuitas'].includes(mode))
      return reply(`☾ ${B('SIMULASI CICILAN')}\n${prefix}cicilan <pokok> <bunga%/thn> <tenor bln> [flat|anuitas]\nMisaal: ${prefix}cicilan 12jt 12 12 flat\n\n┣ flat : Flower se pokok start\n┗ anuitas : Flower se Remaining pokok (default)`)
    const rows = []; let monthly, totalBunga = 0
    if (mode === 'flat') {
      const b = P * (rate / 100) * (n / 12) / n; monthly = P / n + b; totalBunga = b * n; let sisa = P
      for (let i = 1; i <= n; i++) { sisa -= P / n; rows.push([i, b, Math.max(0, sisa)]) }
    } else {
      const r = rate / 100 / 12; monthly = r === 0 ? P / n : P * r / (1 - Math.pow(1 + r, -n)); let sisa = P
      for (let i = 1; i <= n; i++) { const b = sisa * r; totalBunga += b; sisa -= monthly - b; rows.push([i, b, Math.max(0, sisa)]) }
    }
    let t = `☾ ${B('SIMULASI CICILAN')} (${mode})\n\n${B('Pokok')} : ${K.rupiah(P)}\n${B('Flower')} : ${rate}%/tahun\n${B('Tenor')} : ${n} mahina\n\n┣ Cicilan/mahina : *${K.rupiah(monthly)}*\n┣ Total Flower : ${K.rupiah(totalBunga)}\n┗ Total Pay karein : *${K.rupiah(P + totalBunga)}*\n\n`
    const show = rows.length > 6 ? [...rows.slice(0, 3), null, ...rows.slice(-2)] : rows
    for (const r of show) t += r ? `· Bln ${r[0]}: Flower ${K.rupiah(r[1])} • Remaining ${K.rupiah(r[2])}\n` : '  ⋮\n'
    return reply(t + `\n_Simulasi sirf; number bank sakta hai different (admin, provisi, asuransi)._`)
  },
}

export default fromSpec(spec)
