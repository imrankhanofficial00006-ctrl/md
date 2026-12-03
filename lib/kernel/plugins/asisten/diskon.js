// cr: Abdul MD
// Discount bertingkat + PPN
import { asisten as K } from '../../lib/core/data.js'
import { B } from '../../lib/core/data.js'
import { fromSpec } from '../../lib/platform/wa.js'
const spec = {
  name: 'diskon', alias: [], category: 'asisten', noLimit: true, cmds: ['diskon'],
  desc: 'Calculate karein qeemat baad Discount (sakta hai bertingkat, mis. 50+20) aur PPN',
  run: async ({ args, prefix, reply }) => {
    const harga = K.parseNominal(args[0]), ds = String(args[1] || '').replace(/%/g, '').split('+').map(parseFloat), ppn = args[2] !== undefined ? parseFloat(args[2]) : 0
    if (!(harga > 0) || !ds.length || ds.some(d => !(d >= 0 && d <= 100)) || !(ppn >= 0))
      return reply(`☾ ${B('CALCULATE KAREIN DISCOUNT')}\n${prefix}Discount <qeemat> <diskon%> [ppn%]\nDiscount bertingkat istemal karein Sign +\nMisaal: ${prefix}Discount 500rb 50+20 11`)
    let cur = harga; const steps = []
    for (const d of ds) { const cut = cur * d / 100; cur -= cut; steps.push(`· −${d}% = ${K.rupiah(cut)}`) }
    const pajak = cur * ppn / 100, hemat = harga - cur
    let t = `☾ ${B('CALCULATE KAREIN DISCOUNT')}\n\n${B('Price start')} : ${K.rupiah(harga)}\n${steps.join('\n')}\n\n${B('Ke baad Discount')} : *${K.rupiah(cur)}*\n`
    if (ppn) t += `${B('PPN')} ${ppn}% : +${K.rupiah(pajak)}\n${B('Total Pay karein')} : *${K.rupiah(cur + pajak)}*\n`
    return reply(t + `\nHemat ${K.rupiah(hemat)} (${(hemat / harga * 100).toFixed(1)}%)`)
  },
}

export default fromSpec(spec)
