// cr: Abdul MD
// Info tareekh: din ke-kitna mein setahun, saal kabisat, Amount din mein mahina.
//   .harike [tareekh] • .kabisat <saal> • .jumlahhari <mahina> <saal>
import { asisten as K } from '../../lib/core/data.js'
import { B } from '../../lib/core/data.js'
import { fromSpec } from '../../lib/platform/wa.js'
const leap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0
const dim = (y, mo) => [31, leap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mo - 1]
function isoWeek(key) { const d = new Date(key + 'T00:00:00Z'), day = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - day + 3); const w1 = new Date(Date.UTC(d.getUTCFullYear(), 0, 4)); return { week: 1 + Math.round(((d - w1) / 86400000 - 3 + ((w1.getUTCDay() + 6) % 7)) / 7), year: d.getUTCFullYear() } }
const BLN = K.BULAN.map(b => b.toLowerCase())
const spec = {
  name: 'tanggalplus', as: 'harike', alias: ['harike', 'kabisat', 'jumlahhari'], category: 'asisten', noLimit: true, cmds: ['tanggalplus'],
  desc: 'Info tareekh: din ke-kitna mein setahun, saal kabisat, Amount din mein mahina',
  run: async ({ command, args, prefix, reply }) => {
    if (command === 'kabisat') {
      const y = parseInt(args[0], 10); if (!(y >= 1 && y <= 9999)) return reply(`${B('YEAR KABISAT')}\n${prefix}kabisat 2028`)
      let nx = y + 1; while (!leap(nx)) nx++
      return reply(`📆 ${B('YEAR KABISAT')}\n${y} ${leap(y) ? '*hai* Year kabisat (366 Day, February 29 Day)' : '*nahi* Year kabisat (365 Day)'}.\nYear kabisat agla / Next baad ${y}: *${nx}*`)
    }
    if (command === 'jumlahhari') {
      const mo = /^\d+$/.test(args[0] || '') ? parseInt(args[0], 10) : BLN.findIndex(b => b.startsWith(String(args[0] || 'zzz').toLowerCase().slice(0, 3))) + 1, y = parseInt(args[1], 10) || parseInt(K.dayKey().slice(0, 4), 10)
      if (!(mo >= 1 && mo <= 12) || !(y >= 1 && y <= 9999)) return reply(`${B('AMOUNT DAY')}\n${prefix}jumlahhari February 2028\n${prefix}jumlahhari 10 2026`)
      return reply(`📆 ${K.BULAN[mo - 1]} ${y} rakhta hai *${dim(y, mo)} din*.`)
    }
    const key = args[0] ? K.parseTanggal(args[0]) : K.dayKey(); if (!key) return reply(`✕ Tareekh ghalat hai.\n${prefix}harike 2026-12-25\n${prefix}harike 25-12-2026`)
    const y = +key.slice(0, 4), n = Math.round((new Date(key + 'T00:00:00Z') - new Date(Date.UTC(y, 0, 1))) / 86400000) + 1, total = leap(y) ? 366 : 365, w = isoWeek(key), q = Math.ceil(+key.slice(5, 7) / 3)
    return reply(`📆 ${B('DAY KE-KITNA')}\n${K.fmtTanggal(key)}\n┣ Din ke : *${n}* se ${total}\n┣ Hafta  : ke-${w.week} (ISO ${w.year})\n┣ Kuartal : Q${q}\n┣ Remaining : ${total - n} din dobara di saal ${y}\n┗ ${K.bar(n / total)} ${Math.round(n / total * 100)}%`)
  },
}

export default fromSpec(spec)
