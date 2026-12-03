// cr: Abdul MD
// Kitchen: .takaran (cup/sdm/sdt <-> gram), .oven (Temperature C/F/gas), .skalaresep (tabdeel karein porsi Recipe)
import { B } from '../../lib/core/data.js'
import { fromSpec } from '../../lib/platform/wa.js'
// gram per 1 cup (240 ml); Material liquid mein ml
const BAHAN = { tepung: [125, 'g'], terigu: [125, 'g'], gula: [200, 'g'], gulahalus: [120, 'g'], gulamerah: [213, 'g'], mentega: [227, 'g'], margarin: [227, 'g'], minyak: [218, 'g'], air: [240, 'ml'], susu: [245, 'ml'], beras: [185, 'g'], madu: [340, 'g'], garam: [288, 'g'], maizena: [128, 'g'], kakao: [85, 'g'], oat: [90, 'g'] }
const SAT = { cup: 1, gelas: 1, sdm: 1 / 16, sdt: 1 / 48 }
const num = (x) => String(+x.toFixed(2)).replace('.', ',')
const GAS = [[140, 1], [150, 2], [160, 3], [180, 4], [190, 5], [200, 6], [220, 7], [230, 8], [240, 9]]
function frac(s) { s = s.replace(',', '.'); const m = s.match(/^(\d+)\/(\d+)$/); return m ? +m[1] / +m[2] : parseFloat(s) }

const spec = {
  name: 'takaran', alias: ['oven', 'skalaresep', 'resepskala'], category: 'asisten', noLimit: true, cmds: ['takaran'],
  desc: 'Tool Kitchen: takaran cup/Spoon ke gram, Temperature oven, aur tabdeel karein porsi Recipe',
  run: async ({ args, text, command, prefix, reply }) => {
    if (command === 'oven') {
      const m = String(args[0] || '').toLowerCase().match(/^(\d+(?:[.,]\d+)?)(c|f)?$/); if (!m) return reply(`☾ ${B('TEMPERATURE OVEN')}\n${prefix}oven 180  _(Celsius)_\n${prefix}oven 350f  _(Fahrenheit)_`)
      let v = parseFloat(m[1].replace(',', '.')); const isF = m[2] === 'f'; const c = isF ? (v - 32) * 5 / 9 : v, fh = isF ? v : v * 9 / 5 + 32
      if (c < 50 || c > 330) return reply('✕ Temperature bahar rentang oven rumahan (50–330 °C).')
      const g = GAS.reduce((b, x) => (Math.abs(x[0] - c) < Math.abs(b[0] - c) ? x : b)), tingkat = c < 150 ? 'neecha' : c < 190 ? 'ho raha' : c < 230 ? 'garam' : 'bohot garam'
      return reply(`☾ ${B('TEMPERATURE OVEN')}\n┣ Celsius : *${Math.round(c)} °C*\n┣ Fahrenheit : *${Math.round(fh)} °F*\n┣ Gas mark (Nearest) : ${g[1]}\n┗ Level : ${tingkat}${c > 230 ? '\n\n_Untuk oven Electricity normal, kam karein taqreeban 10–20 °C agar use karta hai mode Fan (fan)._' : ''}`)
    }
    if (command === 'skalaresep') {
      const lines = String(text || '').split(/[|\n]/).map(s => s.trim()).filter(Boolean), head = (lines.shift() || '').match(/^(\d+(?:[.,]\d+)?)\s*(?:>|->|ke)\s*(\d+(?:[.,]\d+)?)$/i)
      if (!head || !lines.length) return reply(`☾ ${B('SCALE RECIPE')}\n${prefix}skalaresep 4>10 | 200g Flour | 2 Egg | 1/2 sdt Salt\n_Angka pehla = porsi asli, doosra = porsi jo desired. Pisahkan Material ke sath |_`)
      const a = parseFloat(head[1].replace(',', '.')), b = parseFloat(head[2].replace(',', '.')); if (!(a > 0) || !(b > 0)) return reply('✕ Porsi zaroori hai zyada se 0.')
      const k = b / a; let t = `☾ ${B('SCALE RECIPE')}  ×${num(k)}\n_${num(a)} porsi → ${num(b)} porsi_\n\n`
      for (const l of lines.slice(0, 40)) { const mm = l.match(/^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?)\s*(.*)$/); if (!mm) { t += `◇ ${l} _(baghair number, sesuaikan khud)_\n`; continue }
        const raw = mm[1].split(/\s+/), qty = raw.reduce((s, x) => s + frac(x), 0); t += `◆ ${num(qty * k)} ${mm[2]}  _(asli ${mm[1]})_\n` }
      return reply(t + '\n_Telur, ragi, aur Developer: bulatkan ke mutabiq Needs, Time cook aam taur par zaroorat disesuaikan._')
    }
    // .takaran
    const list = Object.keys(BAHAN).join(', ')
    const help = `☾ ${B('TAKARAN KITCHEN')}\n${prefix}takaran 2 cup Flour\n${prefix}takaran 3 sdm Sugar\n${prefix}takaran 250 gram Flour _(back ke cup/sdm)_\n\n_Bahan: ${list}. Cup = 240 ml, sdm = 15 ml, sdt = 5 ml (score pendekatan)._`
    const n = frac(args[0] || ''), u = String(args[1] || '').toLowerCase().replace(/^gram$|^gr$/, 'g'), bhn = String(args[2] || '').toLowerCase()
    if (!(n > 0) || !BAHAN[bhn]) return reply(help)
    const [gpc, unit] = BAHAN[bhn]
    if (SAT[u]) return reply(`☾ ${B('TAKARAN')}\n${num(n)} ${u} ${bhn} ≈ *${num(n * SAT[u] * gpc)} ${unit}*`)
    if (['g', 'ml'].includes(u)) { const cup = n / gpc; return reply(`☾ ${B('TAKARAN')}\n${num(n)} ${u} ${bhn} ≈\n┣ *${num(cup)}* cup\n┣ *${num(cup * 16)}* sdm\n┗ *${num(cup * 48)}* sdt`) }
    return reply(help)
  },
}

export default fromSpec(spec)
