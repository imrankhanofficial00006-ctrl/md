// cr: Abdul MD
// Stopwatch Private + lap (berbasis timestamp, tahan restart)
import { asisten as K } from '../../lib/core/data.js'
import { B } from '../../lib/core/data.js'
import { fromSpec } from '../../lib/platform/wa.js'
const fmt = (ms) => { const t = Math.floor(ms / 10), cs = String(t % 100).padStart(2, '0'), s = Math.floor(t / 100), ss = String(s % 60).padStart(2, '0'), hh = Math.floor(s / 3600), mm = Math.floor(s / 60) % 60; return `${hh ? hh + ':' + String(mm).padStart(2, '0') : Math.floor(s / 60)}:${ss}.${cs}` }
const spec = {
  name: 'stopwatch', alias: [], category: 'asisten', noLimit: true, cmds: ['stopwatch'],
  desc: 'Stopwatch Private ke sath lap: start, lap, stop, check karein',
  run: async ({ m, args, prefix, reply }) => {
    const sub = (args[0] || 'check karein').toLowerCase(), sw = K.get(m.sender, 'stopwatch', null)
    if (['start', 'start karein', 'go'].includes(sub)) {
      if (sw) return reply(`☾ Stopwatch ho chuka walking: *${fmt(Date.now() - sw.start)}*\n_${prefix}stopwatch stop ke liye berhenti_`)
      K.set(m.sender, 'stopwatch', { start: Date.now(), laps: [] }); return reply(`☾ ${B('STOPWATCH')} dimulai.\n_${prefix}stopwatch lap • ${prefix}stopwatch stop_`)
    }
    if (!sw) return reply(`Stopwatch abhi nahi Road. Shuru karein: ${prefix}stopwatch start`)
    const el = Date.now() - sw.start
    if (['lap', 'split'].includes(sub)) {
      if (sw.laps.length >= 50) return reply('✕ Max 50 lap.')
      sw.laps.push(el); K.set(m.sender, 'stopwatch', sw)
      return reply(`☾ ${B('LAP')} ${sw.laps.length}\n┣ Total : ${fmt(el)}\n┗ Lap : +${fmt(el - (sw.laps[sw.laps.length - 2] || 0))}`)
    }
    if (['stop', 'stop', 'selesai'].includes(sub)) {
      K.set(m.sender, 'stopwatch', null)
      let t = `☾ ${B('STOPWATCH COMPLETE')}\n\nTime total: *${fmt(el)}*`
      if (sw.laps.length) { const d = sw.laps.map((l, i) => l - (sw.laps[i - 1] || 0)); t += `\n\n` + sw.laps.map((l, i) => `${i + 1}. ${fmt(l)} (+${fmt(d[i])})`).join('\n') + `\n\nFastest: lap ${d.indexOf(Math.min(...d)) + 1}` }
      return reply(t)
    }
    return reply(`☾ Walking: *${fmt(el)}* (${sw.laps.length} lap)`)
  },
}

export default fromSpec(spec)
