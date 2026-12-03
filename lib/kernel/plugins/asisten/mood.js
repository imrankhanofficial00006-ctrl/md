// cr: Abdul MD
// Jurnal mood Daily (1-5) + aadad-o-shumar
import { asisten as K } from '../../lib/core/data.js'
import { B } from '../../lib/core/data.js'
import { fromSpec } from '../../lib/platform/wa.js'
const LABEL = { 1: 'Bura', 2: 'Kam accha', 3: 'Normal sirf', 4: 'Accha', 5: 'External normal' }
const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n)

const spec = {
  name: 'mood', alias: [], category: 'asisten', noLimit: true, cmds: ['mood'],
  desc: 'Jurnal suasana Heart Daily (1-5), History, aur aadad-o-shumar Weekly/Monthly',
  run: async ({ m, args, prefix, reply }) => {
    const logs = K.get(m.sender, 'mood', {}), first = (args[0] || '').toLowerCase()
    if (/^[1-5]$/.test(first)) {
      const note = args.slice(1).join(' ').trim().slice(0, 140); logs[K.dayKey()] = { v: +first, note }
      const keys = Object.keys(logs).sort().slice(-400)
      K.set(m.sender, 'mood', Object.fromEntries(keys.map(k => [k, logs[k]])))
      return reply(`☾ ${B('MOOD AAJ')}\n${stars(+first)}  *${LABEL[first]}* (${first}/5)${note ? `\n┗ ${note}` : ''}\n\n_Statistik: ${prefix}mood statistik_`)
    }
    if (['riwayat', 'history', 'list'].includes(first)) {
      const ks = Object.keys(logs).sort().slice(-10).reverse()
      if (!ks.length) return reply('Abhi nahi maujood hai note mood.')
      return reply(`☾ ${B('10 NOTE AAKHRI')}\n\n` + ks.map(k => `${stars(logs[k].v)} ${K.fmtTanggal(k)}${logs[k].note ? `\n   _${logs[k].note}_` : ''}`).join('\n'))
    }
    if (['statistik', 'stat', 'stats', 'rata'].includes(first)) {
      const st = (n) => { const v = []; for (let i = 0; i < n; i++) { const e = logs[K.addDays(K.dayKey(), -i)]; if (e) v.push(e.v) } return v.length ? { avg: v.reduce((a, b) => a + b, 0) / v.length, n: v.length } : null }
      const w = st(7), mo = st(30)
      if (!w && !mo) return reply(`Abhi nahi maujood hai data. Catat pehle: ${prefix}mood 4`)
      let spark = ''; for (let i = 6; i >= 0; i--) { const e = logs[K.addDays(K.dayKey(), -i)]; spark += e ? e.v : '·' }
      let t = `☾ ${B('STATS MOOD')}\n\n${B('7 Day')} : ${spark.split('').join(' ')}\n`
      if (w) t += `\n*Hafta ye* — average ${w.avg.toFixed(1)}/5\n${K.bar(w.avg / 5)} (${w.n} din Recorded)`
      if (mo) t += `\n\n*30 din* — average ${mo.avg.toFixed(1)}/5\n${K.bar(mo.avg / 5)} (${mo.n} din Recorded)`
      return reply(t)
    }
    const td = logs[K.dayKey()]
    return reply(`☾ ${B('JURNAL MOOD')}\n${td ? `Aaj: ${stars(td.v)} ${LABEL[td.v]}\n` : ''}\nScale: 1 bura … 5 external normal\n┣ ${prefix}mood <1-5> [note]\n┣ ${prefix}mood History\n┗ ${prefix}mood aadad-o-shumar`)
  },
}

export default fromSpec(spec)
