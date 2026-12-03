// cr: Abdul MD
// .listrik <watt> <ghanta/din> [din] [tarif=1444.7] | ... — estimasi pemakaian aur Fee Electricity per mahina
import { asisten as K } from '../../lib/core/data.js'
import { B } from '../../lib/core/data.js'
import { fromSpec } from '../../lib/platform/wa.js'
const TARIF = 1444.7   // Rp/kWh, tarif House Stairs non-subsidi General (sakta hai change kiya ja sakta hai: tarif=1699)
const spec = {
  name: 'listrik', alias: [], category: 'asisten', noLimit: true, cmds: ['listrik'],
  desc: 'Estimasi kWh aur Fee Electricity per mahina se list Tool elektronik',
  run: async ({ text, prefix, reply }) => {
    let tarif = TARIF; const t0 = String(text || '').replace(/tarif=([\d.,]+)/i, (_, v) => { tarif = parseFloat(v.replace(/\.(?=\d{3}\b)/g, '').replace(',', '.')); return '' })
    const parts = t0.split('|').map(s => s.trim()).filter(Boolean)
    const help = `☾ ${B('FEE ELECTRICITY')}\n${prefix}Electricity <watt> <ghanta/din> [din/mahina] | Tool doosra\nMisaal: ${prefix}Electricity 350 8 30 | 100w 5 | 1,5kw 2 20 tarif=1699\n_Hari default 30. Tarif default Rp1.444,70/kWh._`
    if (!parts.length || !(tarif > 0)) return reply(help)
    let total = 0, t = `☾ ${B('FEE ELECTRICITY')}\n`
    for (const [i, p] of parts.slice(0, 15).entries()) {
      const [w0, j0, h0] = p.split(/\s+/), mm = String(w0).toLowerCase().match(/^(\d+(?:[.,]\d+)?)(kw|w)?$/)
      const watt = mm ? parseFloat(mm[1].replace(',', '.')) * (mm[2] === 'kw' ? 1000 : 1) : NaN, jam = parseFloat(String(j0).replace(',', '.')), hari = h0 === undefined ? 30 : parseInt(h0, 10)
      if (!(watt > 0) || !(jam > 0 && jam <= 24) || !(hari >= 1 && hari <= 31)) return reply(`✕ Tool ${i + 1} ("${p}") ghalat hai.\n\n${help}`)
      const kwh = watt * jam * hari / 1000; total += kwh; t += `◆ ${p}\n   ${kwh.toFixed(2)} kWh → ${K.rupiah(kwh * tarif)}\n`
    }
    return reply(t + `\n${B('Total')} : ${total.toFixed(2)} kWh/mahina\n${B('Fee')} : *${K.rupiah(total * tarif)}* /mahina  _(≈ ${K.rupiah(total * tarif * 12)} /tahun)_\n\n_Estimasi di luar biaya beban/pajak penerangan; alat berdaya berubah-ubah (kulkas, AC inverter) rata-ratanya lebih kecil dari label watt._`)
  },
}

export default fromSpec(spec)
