// cr: Abdul MD
// Kalkulator keuangan lanjutan: nabung, Flower, inflasi, bep, margin, hargajual, danadarurat
import { asisten as K } from '../../lib/core/data.js'
import { B } from '../../lib/core/data.js'
import { fromSpec } from '../../lib/platform/wa.js'
const num = (s) => { const n = parseFloat(String(s ?? '').replace(',', '.').replace('%', '')); return Number.isFinite(n) ? n : NaN }
const Rp = K.rupiah
const row = (k, v) => `┣ ${B(k)} : ${v}`

const spec = {
  name: 'keuangan2', as: 'Flower', alias: ['bunga', 'targetnabung', 'inflasi', 'bep', 'margin', 'hargajual', 'danadarurat'], category: 'asisten', noLimit: true,
  cmds: ['keuangan2'],
  desc: 'Keuangan: target nabung, Flower majemuk, inflasi, BEP, margin, bechne ki qeemat, dana darurat',
  run: async ({ command, args, prefix, reply }) => {
    const bad = (u) => reply(`✕ Format ghalat hai.\nMisaal: ${prefix}${u}`)
    switch (command) {
      case 'targetnabung': {   // target, mahina, [Flower %/saal]
        const T = K.parseNominal(args[0]), n = parseInt(args[1], 10), r = args[2] ? num(args[2]) : 0
        if (!(T > 0) || !(n > 0) || n > 1200 || !(r >= 0)) return bad('targetnabung 50jt 24 5 (target, Amount Month, Flower %/tahun - opsional)')
        const i = r / 100 / 12, pmt = i ? T * i / (Math.pow(1 + i, n) - 1) : T / n
        return reply(`${B('PLAN MENABUNG')}\n${row('Target', Rp(T))}\n${row('Jangka', n + ' Month')}\n${row('Flower', r + '%/tahun')}\n┗ ${B('Deposit karein per Month')} : *${Rp(pmt)}*\n\n_Total setoran ${Rp(pmt * n)}${i ? `, Flower taqreeban ${Rp(T - pmt * n)}` : ''}._`)
      }
      case 'bunga': {    // pokok, %/saal, saal, [Daily|Monthly|Yearly]
        const P = K.parseNominal(args[0]), r = num(args[1]), t = num(args[2]), per = (args[3] || 'Monthly').toLowerCase()
        const m = { harian: 365, bulanan: 12, kuartal: 4, tahunan: 1 }[per]
        if (!(P > 0) || !(r >= 0) || !(t > 0) || !m) return bad('Flower 10jt 6 5 Monthly (pokok, %/tahun, Year, Daily|Monthly|kuartal|Yearly)')
        const A = P * Math.pow(1 + r / 100 / m, m * t), S = P * (1 + r / 100 * t)
        return reply(`${B('FLOWER MAJEMUK')}\n${row('Pokok', Rp(P))}\n${row('Flower', r + '%/tahun, ' + per)}\n${row('Time', t + ' Year')}\n${row('Score end', '*' + Rp(A) + '*')}\n┗ ${B('Profit')} : ${Rp(A - P)}\n\n_Bunga tunggal (baghair berbunga dobara): ${Rp(S)}_`)
      }
      case 'inflasi': {  // nominal, %/saal, saal
        const P = K.parseNominal(args[0]), r = num(args[1]), t = num(args[2])
        if (!(P > 0) || !(r >= 0) || !(t > 0)) return bad('inflasi 100jt 4 10   (nominal, inflasi %/tahun, Year)')
        const f = Math.pow(1 + r / 100, t)
        return reply(`${B('DAMPAK INFLASI')} ${r}%/saal, ${t} saal\n${row('Money ' + Rp(P) + ' baad mein setara', '*' + Rp(P / f) + '* aaj')}\n┗ ${B('Agar Power Buy karein sama zaroorat hai')} : *${Rp(P * f)}*\n\n_Kehilangan Power khareedein ${((1 - 1 / f) * 100).toFixed(1)}%._`)
      }
      case 'bep': {      // Fee Fixed, qeemat/unit, Fee variable/unit
        const F = K.parseNominal(args[0]), p = K.parseNominal(args[1]), v = K.parseNominal(args[2])
        if (!(F >= 0) || !(p > 0) || !(v >= 0)) return bad('bep 5jt 25rb 10rb (Fee Fixed, Price Sell karein/unit, Fee variable/unit)')
        if (p <= v) return reply('✕ Bechne ki qeemat zaroori hai zyada bada se Fee variable per unit.')
        const q = Math.ceil(F / (p - v))
        return reply(`${B('DOT IMPAS (BEP)')}\n${row('Margin kontribusi/unit', Rp(p - v))}\n${row('BEP unit', '*' + q.toLocaleString('id-ID') + ' unit*')}\n┗ ${B('BEP rupiah')} : *${Rp(q * p)}*\n\n_Jual upar ${q.toLocaleString('id-ID')} unit naya shuru karein Profit._`)
      }
      case 'margin': {   // Capital, bechein
        const c = K.parseNominal(args[0]), s = K.parseNominal(args[1])
        if (!(c > 0) || !(s >= 0)) return bad('margin 80rb 100rb (Capital, Price Sell karein)')
        return reply(`${B('MARGIN & MARKUP')}\n${row('Profit', Rp(s - c))}\n${row('Margin', ((s - c) / s * 100).toFixed(1) + '% se Price Sell karein')}\n┗ ${B('Markup')} : ${((s - c) / c * 100).toFixed(1)}% se Capital`)
      }
      case 'hargajual': { // Capital, margin %
        const c = K.parseNominal(args[0]), g = num(args[1])
        if (!(c > 0) || !(g >= 0) || g >= 100) return bad('hargajual 80rb 25 (Capital, margin % se Price Sell karein)')
        return reply(`${B('PRICE SELL KAREIN')}\n${row('Capital', Rp(c))}\n${row('Target margin', g + '%')}\n┗ ${B('Price Sell karein')} : *${Rp(c / (1 - g / 100))}*\n\n_Dengan markup ${g}% se Capital: ${Rp(c * (1 + g / 100))}_`)
      }
      case 'danadarurat': { // pengeluaran Monthly, status
        const e = K.parseNominal(args[0]), st = (args[1] || 'lajang').toLowerCase()
        const [a, b] = { lajang: [3, 6], menikah: [6, 9], keluarga: [9, 12], anak: [9, 12] }[st] || []
        if (!(e > 0) || !a) return bad('danadarurat 4jt lajang (pengeluaran/Month, status: lajang|Married|Family)')
        return reply(`${B('DANA DARURAT')} (${st})\n${row('Pengeluaran/bulan', Rp(e))}\n${row('Ideal', a + '-' + b + ' Month')}\n┗ ${B('Target')} : *${Rp(e * a)}* pahunch gaya *${Rp(e * b)}*\n\n_Simpan mein jagah jo asaan dicairkan aur nahi berisiko (tabungan/deposito/reksa dana Market paise)._`)
      }
    }
  },
}

export default fromSpec(spec)
