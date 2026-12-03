// cr: Abdul MD
// FINANSIAL: .thr <gaji> <masa kerja mahina>  •  .laba <modal> <bechne ki qeemat>   (PPN ho chuka maujood hai di .ppn ka plugin Discount)
// Number ijazat 5k / 250rb / 2jt. Nateeja perkiraan, nahi hai nasihat pajak Official.
import { B } from '../../lib/core/data.js'
import { asisten as K } from '../../lib/core/data.js'
import { fromSpec } from '../../lib/platform/wa.js'
const rp = (n) => 'Rp' + Math.round(n).toLocaleString('id-ID')

const spec = {
  name: 'finansial', as: 'thr', alias: ['thr', 'laba', 'untung', 'labarugi'], category: 'asisten', cmds: ['finansial'], noLimit: true,
  desc: 'Calculate karein THR (ke mutabiq Period Work) aur Profit/margin Sale',
  run: async ({ reply, args, prefix, command }) => {
    if (command === 'thr') {
      const g = K.parseNominal(args[0]), mk = Number(args[1])
      if (!Number.isFinite(g) || g <= 0 || !Number.isFinite(mk) || mk < 0) return reply(`Misaal: ${prefix}thr 5jt 8 (Salary 5 million, Period Work 8 mahina)`)
      if (mk < 1) return reply('Period Work kam se 1 mahina abhi nahi berhak upar THR.')
      const thr = mk >= 12 ? g : g * mk / 12
      return reply(`${B('THR')}\nSalary + tunjangan Fixed : ${rp(g)}\nPeriod Work : ${mk} mahina\n${mk >= 12 ? 'Period Work ≥ 12 Month → 1× Salary' : `Proporsional → ${mk}/12 × gaji`}\n\nPerkiraan THR : *${rp(thr)}*\n_Rumus General Permenaker 6/2016; qawaneen Company sakta hai different._`)
    }
    // Profit
    const m = K.parseNominal(args[0]), j = K.parseNominal(args[1])
    if (!Number.isFinite(m) || !Number.isFinite(j) || m <= 0 || j < 0) return reply(`Misaal: ${prefix}Profit 80rb 100rb (Capital 80 thousand, bechein 100 thousand)\nOpsional Amount Item: ${prefix}Profit 80rb 100rb 50`)
    const qty = Math.max(1, Math.floor(Number(args[2]) || 1)), p = j - m
    return reply(`${B('PROFIT / LOSS')}\nCapital / unit : ${rp(m)}\nSell karein / unit : ${rp(j)}\n${p >= 0 ? 'Profit' : 'Loss'} / unit  : *${rp(Math.abs(p))}*\nMargin       : ${(p / j * 100 || 0).toFixed(1)}% se bechne ki qeemat\nMarkup       : ${(p / m * 100).toFixed(1)}% se Capital${qty > 1 ? `\n\nUntuk ${qty} unit:\nModal ${rp(m * qty)} • Omzet ${rp(j * qty)}\n${p >= 0 ? 'Profit' : 'Loss'} total : *${rp(Math.abs(p) * qty)}*` : ''}`)
  },
}

export default fromSpec(spec)
