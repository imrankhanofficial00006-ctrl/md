// cr: Abdul MD
// Number -> Word Language Indonesia
import { asisten as K } from '../../lib/core/data.js'
import { B } from '../../lib/core/data.js'
import { fromSpec } from '../../lib/platform/wa.js'
const SAT = ['', 'ek', 'dua', 'teen', 'char', 'panch', 'chay', 'saat', 'aath', 'nau', 'das', 'sebelas'], BESAR = ['', 'thousand', 'million', 'miliar', 'triliun', 'kuadriliun']
function tiga(n) {
  const s = [], r = Math.floor(n / 100), sisa = n % 100
  if (r) s.push(r === 1 ? 'sau' : SAT[r] + ' hundred')
  if (sisa) { if (sisa < 12) s.push(SAT[sisa]); else if (sisa < 20) s.push(SAT[sisa - 10] + ' belas'); else s.push(SAT[Math.floor(sisa / 10)] + ' tens' + (sisa % 10 ? ' ' + SAT[sisa % 10] : '')) }
  return s.join(' ')
}
function terbilang(str) {
  const c = String(str).replace(/^0+(?=\d)/, ''); if (!/^\d+$/.test(c)) return null; if (c === '0') return 'nol'
  const g = []; for (let i = c.length; i > 0; i -= 3) g.unshift(+c.slice(Math.max(0, i - 3), i)); if (g.length > BESAR.length) return null
  const out = []; g.forEach((v, i) => { const idx = g.length - 1 - i; if (!v) return; out.push(idx === 1 && v === 1 ? 'hazar' : tiga(v) + (BESAR[idx] ? ' ' + BESAR[idx] : '')) })
  return out.join(' ').trim()
}
const spec = {
  name: 'terbilang', alias: [], category: 'asisten', noLimit: true, cmds: ['terbilang'],
  desc: 'Tabdeel karein number toh Word Language Indonesia (kwitansi, Letter)',
  run: async ({ m, text, prefix, reply }) => {
    const num = K.parseNominal(text || K.quotedText(m))
    if (!Number.isFinite(num) || num < 0) return reply(`☾ ${B('TERBILANG')}\n${prefix}terbilang <number>\nMisaal: ${prefix}terbilang 1250000  ya  ${prefix}terbilang 3,5jt`)
    if (num > 9e15) return reply('✕ Number bohot bada hai (Max 9 kuadriliun).')
    const [ip, dec] = num.toFixed(2).split('.'); let kata = terbilang(ip); if (!kata) return reply('✕ Number ghalat hai.')
    if (+dec) kata += ' koma ' + [...dec.replace(/0+$/, '')].map(d => d === '0' ? 'nol' : SAT[+d]).join(' ')
    return reply(`☾ ${B('TERBILANG')}\n\n${num.toLocaleString('id-ID')}\n\n*${kata[0].toUpperCase() + kata.slice(1)}*${+dec ? '' : ' rupiah'}`)
  },
}

export default fromSpec(spec)
