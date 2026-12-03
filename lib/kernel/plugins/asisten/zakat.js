// cr: Abdul MD
// Kalkulator zakat: Income, maal, Gold, fitrah
import { asisten as K } from '../../lib/core/data.js'
import { B } from '../../lib/core/data.js'
import { fromSpec } from '../../lib/platform/wa.js'
const NISAB = 85, RATE = 0.025
const spec = {
  name: 'zakat', alias: [], category: 'asisten', noLimit: true, cmds: ['zakat'],
  desc: 'Kalkulator zakat: Income, maal (Treasure), Gold, aur fitrah',
  run: async ({ args, prefix, reply }) => {
    const jenis = (args[0] || '').toLowerCase(), R = K.rupiah
    const help = `☾ ${B('KALKULATOR ZAKAT')}\n\n${prefix}zakat Income 8jt 1500000\n┗ Salary/mahina, qeemat Gold/gram\n${prefix}zakat maal 200jt 1500000\n┗ total Treasure setahun, qeemat Gold/gram\n${prefix}zakat Gold 100 1500000\n┗ gram Gold, qeemat Gold/gram\n${prefix}zakat fitrah 4 15000\n┗ Amount jiwa, qeemat beras/kg\n\n_Harga Gold filled manual agar ke mutabiq qeemat Latest (check karein Antam/BAZNAS)._`
    if (!jenis) return reply(help)
    const note = `\n\n_Perkiraan berdasar ketentuan General (nisab 85 gram Gold, kadar 2,5%). Ke liye kepastian, poochein ke BAZNAS/LAZ ya ustaz Trusted._`
    if (jenis === 'fitrah') {
      const jiwa = parseInt(args[1], 10), harga = K.parseNominal(args[2]); if (!(jiwa >= 1) || !(harga > 0)) return reply(help)
      return reply(`☾ ${B('ZAKAT FITRAH')}\n\n${B('Jiwa')} : ${jiwa}\n${B('Per jiwa')} : 2,5 kg beras\n\n┣ Beras total : *${jiwa * 2.5} kg*\n┣ Setara paise : *${R(jiwa * 2.5 * harga)}* (@ ${R(harga)}/kg)\n┗ Per jiwa : ${R(2.5 * harga)}\n\n_Ukuran 2,5 kg following BAZNAS; kuch hissa ulama use karta hai 3,5 liter. Poochein ke lembaga zakat setempat._`)
    }
    const x = K.parseNominal(args[1]), emas = K.parseNominal(args[2])
    if (!(x > 0) || !(emas > 0) || !['penghasilan', 'maal', 'emas'].includes(jenis)) return reply(help)
    const nisab = NISAB * emas
    if (jenis === 'penghasilan') {
      const nb = nisab / 12, ok = x >= nb
      return reply(`☾ ${B('ZAKAT INCOME')}\n\n${B('Penghasilan/bln')} : ${R(x)}\n${B('Nisab/bulan')} : ${R(nb)}\n_(85 gr Gold ÷ 12 @ ${R(emas)})_\n\n${ok ? `✓ Ho chuka mencapai nisab\n┣ Zakat/Month : *${R(x * RATE)}*\n┗ Per Year : ${R(x * RATE * 12)}` : `✕ Abhi nahi mencapai nisab — abhi nahi mandatory zakat (kam ${R(nb - x)}).\nFixed ijazat bersedekah kab sirf.`}${note}`)
    }
    if (jenis === 'maal') {
      const ok = x >= nisab
      return reply(`☾ ${B('ZAKAT MAAL')}\n\n${B('Total Treasure')} : ${R(x)}\n${B('Nisab')} : ${R(nisab)}\n_(85 gr Gold @ ${R(emas)})_\n\n${ok ? `✓ Mencapai nisab (agar ho chuka dimiliki 1 Year/haul)\n┗ Zakat : *${R(x * RATE)}*` : `✕ Abhi nahi mencapai nisab (kam ${R(nisab - x)}).`}${note}`)
    }
    const ok = x >= NISAB
    return reply(`☾ ${B('ZAKAT GOLD')}\n\n${B('Gold')} : ${x} gram (${R(x * emas)})\n${B('Nisab')} : ${NISAB} gram\n\n${ok ? `✓ Mencapai nisab (agar ho chuka 1 Year/haul)\n┗ Zakat : *${(x * RATE).toFixed(2)} gram* ≈ ${R(x * emas * RATE)}` : `✕ Abhi nahi mencapai nisab (kam ${(NISAB - x).toFixed(1)} gram).`}${note}`)
  },
}

export default fromSpec(spec)
