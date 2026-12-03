// cr: Abdul MD
// .ipk <nilai sks, ...>  •  .ipk target <ipk> <sks> <target> <sks depan>  •  .nilai (score end berbobot)
import { B } from '../../lib/core/data.js'
import { fromSpec } from '../../lib/platform/wa.js'
const BOBOT = { A: 4, 'A-': 3.7, AB: 3.5, 'B+': 3.3, B: 3, 'B-': 2.7, BC: 2.5, 'C+': 2.3, C: 2, D: 1, E: 0 }
const f2 = (x) => x.toFixed(2).replace('.', ',')
const predikat = (x) => (x >= 3.51 ? 'Bohot memuaskan / berpotensi cum laude' : x >= 2.76 ? 'Bohot memuaskan' : x >= 2 ? 'Memuaskan' : 'Neeche Requirement lulus General (2,00)')
const spec = {
  name: 'ipk', alias: ['ips', 'nilai', 'nilaiakhir'], category: 'asisten', noLimit: true, cmds: ['ipk'],
  desc: 'Calculate karein IPS/IPK, target IPS, aur score end berbobot',
  run: async ({ args, text, command, prefix, reply }) => {
    if (command === 'nilai') {
      const parts = String(text || '').split('|').map(s => s.trim()).filter(Boolean), help = `☾ ${B('SCORE END')}\n${prefix}score Task 80 20 | uts 70 30 | uas 85 50\n_Tiap komponen: naam, score, bobot (%). Empty karein score komponen abhi nahi bahir niklein ke sath Sign ? misaal: uas ? 50 — bot calculate karein score Min jo needed._`
      if (!parts.length) return reply(help)
      let got = 0, w = 0, unk = null, rows = ''
      for (const p of parts) { const [n, v, b] = p.split(/\s+/), bw = parseFloat(String(b).replace(',', '.')); if (!n || !(bw > 0)) return reply(`✕ Komponen "${p}" ghalat hai.\n\n${help}`)
        w += bw; if (v === '?') { if (unk) return reply('✕ Sirf ek komponen jo ijazat bertanda ?'); unk = { n, bw }; rows += `◇ ${n}: ? (${bw}%)\n` } else { const vv = parseFloat(String(v).replace(',', '.')); if (!(vv >= 0 && vv <= 100)) return reply(`✕ Score "${v}" zaroori hai 0–100.`); got += vv * bw / 100; rows += `◆ ${n}: ${vv} (${bw}%) → ${f2(vv * bw / 100)}\n` } }
      if (Math.abs(w - 100) > 0.01) return reply(`✕ Total bobot zaroori hai 100% (abhi ${w}%).`)
      if (!unk) return reply(`☾ ${B('SCORE END')}\n${rows}\n${B('Score end')} : *${f2(got)}*`)
      const need = (t) => (t - got) / unk.bw * 100, tb = [['A', 80], ['B', 70], ['C', 60], ['D', 50]]
      return reply(`☾ ${B('SCORE END')}\n${rows}\nWaqt ye collected ${f2(got)} Points. Zaroorat hai score *${unk.n}* Min:\n` + tb.map(([g, t]) => { const n = need(t); return `◆ ke liye ${g} (≥${t}): ${n <= 0 ? 'ho chuka Safe' : n > 100 ? 'nahi shayad Achieved' : f2(n)}` }).join('\n') + '\n_Batas Letter A=80, B=70, C=60, D=50 hanyalah example; sesuaikan ke sath Campus/sekolahmu._')
    }
    if ((args[0] || '').toLowerCase() === 'target') {
      const [cur, sks, tgt, nx] = args.slice(1).map(x => parseFloat(String(x).replace(',', '.')))
      if (![cur, sks, tgt, nx].every(Number.isFinite) || cur < 0 || cur > 4 || tgt < 0 || tgt > 4 || sks < 0 || nx <= 0) return reply(`☾ ${B('TARGET IPK')}\n${prefix}ipk target <IPK abhi> <SKS abhi> <IPK target> <SKS semester depan>\nMisaal: ${prefix}ipk target 3,4 60 3,5 20`)
      const need = (tgt * (sks + nx) - cur * sks) / nx
      return reply(`☾ ${B('TARGET IPK')}\nKe liye IPK *${f2(tgt)}* baad ${sks + nx} SKS, IPS semester samne zaroori hai Min *${f2(need)}*.\n${need > 4 ? '_Mustahil mein scale 4,00; lower karein target ya lein zyada bohot SKS._' : need < 0 ? '_Target ho chuka zaroor Achieved._' : '_Skala 4,00._'}`)
    }
    const items = String(text || '').split(/[,;\n|]+/).map(s => s.trim()).filter(Boolean), help = `☾ ${B('IPK / IPS')}\n${prefix}ipk A 3, B+ 2, B 4, AB 3\n${prefix}ipk target 3,4 60 3,5 20\n_Format: <huruf ya number 0–4> <SKS>. Letter: ${Object.keys(BOBOT).join(' ')}_`
    if (!items.length) return reply(help)
    let sks = 0, poin = 0, rows = ''
    for (const [i, it] of items.slice(0, 40).entries()) { const [g, s] = it.split(/\s+/), key = String(g).toUpperCase(), b = key in BOBOT ? BOBOT[key] : parseFloat(String(g).replace(',', '.')), c = parseFloat(String(s).replace(',', '.'))
      if (!(b >= 0 && b <= 4) || !(c > 0 && c <= 10)) return reply(`✕ Eye kuliah ${i + 1} ("${it}") ghalat hai.\n\n${help}`)
      sks += c; poin += b * c; rows += `${i + 1}. ${key in BOBOT ? key : g} × ${c} SKS = ${f2(b * c)}\n` }
    const x = poin / sks
    return reply(`☾ ${B('INDEKS ACHIEVEMENT')}\n${rows}\n┣ Total SKS : ${sks}\n┣ Total mutu : ${f2(poin)}\n┗ ${B('Indeks')} : *${f2(x)}*\n_${predikat(x)} (kriteria General, kampusmu sakta hai different)_`)
  },
}

export default fromSpec(spec)
