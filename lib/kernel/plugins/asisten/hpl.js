// cr: Abdul MD
// .hpl <HPHT> [siklus=28] — perkiraan din persalinan (Formula Naegele) aur Age kehamilan
import { asisten as K } from '../../lib/core/data.js'
import { B } from '../../lib/core/data.js'
import { fromSpec } from '../../lib/platform/wa.js'
const diff = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5)
const spec = {
  name: 'hpl', alias: [], category: 'asisten', noLimit: true, cmds: ['hpl'],
  desc: 'Perkiraan din Born (HPL) se din pehla haid aakhri + Age kehamilan',
  run: async ({ args, prefix, reply }) => {
    const hpht = K.parseTanggal(args[0]), mm = args.slice(1).join(' ').match(/siklus=(\d+)/i), sik = mm ? +mm[1] : 28
    if (!hpht || !(sik >= 21 && sik <= 40)) return reply(`☾ ${B('DAY PERKIRAAN BORN')}\n${prefix}hpl <HPHT> [siklus=28]\nMisaal: ${prefix}hpl 2026-03-01  ya  ${prefix}hpl 01-03-2026 siklus=30\n_HPHT = din pehla haid aakhri. Siklus 21–40 din._`)
    const today = K.dayKey(), hpl = K.addDays(hpht, 280 + (sik - 28)), age = diff(hpht, today)
    if (age < 0) return reply('✕ HPHT nahi ijazat mein Period samne.')
    if (age > 300) return reply('✕ HPHT zyada se 300 din phir; check karein dobara tanggalnya.')
    const w = Math.floor(age / 7), d = age % 7, tri = w < 14 ? 'trimester 1' : w < 28 ? 'trimester 2' : 'trimester 3', sisa = diff(today, hpl)
    return reply(`✓ ${B('DAY PERKIRAAN BORN')}\n┣ HPHT : ${K.fmtTanggal(hpht)}\n┣ ${B('HPL')} : *${K.fmtTanggal(hpl)}*\n┣ Age kehamilan : *${w} Week ${d} din* (${tri})\n┗ ${sisa >= 0 ? `Taqreeban ${sisa} Day ki taraf HPL` : `Ke zariye ${-sisa} Day se HPL`}\n${K.bar(Math.min(1, age / (280 + sik - 28)))}\n\n_Hanya perkiraan ke sath Formula Naegele. Pemeriksaan USG aur konsultasi bidan/Doctor zyada akurat._`)
  },
}

export default fromSpec(spec)
