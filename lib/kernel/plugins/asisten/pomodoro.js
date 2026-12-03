// cr: Abdul MD
// Pomodoro chat mein: .pomodoro [fokus minute] [rest minute] — bot mengingatkan waqt fokus & rest khatam.
// Timer walking mein Memory bot (missing agar bot restart). Ke liye Version visual: .pomolive
import { B } from '../../lib/core/data.js'
import { fromSpec } from '../../lib/platform/wa.js'
const runs = new Map()   // chat|sender -> { timer, phase, cycle, ends, focus, brk }
const clamp = (n, lo, hi, d) => Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n))) : d
const left = (r) => { const s = Math.max(0, Math.round((r.ends - Date.now()) / 1000)); return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}d` }

const spec = {
  name: 'pomodoro', alias: ['pomo', 'fokus', 'stoppomodoro'], category: 'asisten', noLimit: true, cmds: ['pomodoro'],
  desc: 'Pomodoro: .pomodoro [fokus] [rest] • .pomodoro status • .pomodoro stop',
  run: async ({ sock, m, args, command, prefix, reply }) => {
    const key = m.chat + '|' + m.sender, a = (args[0] || '').toLowerCase(), cur = runs.get(key)
    const stop = () => { if (cur) { clearTimeout(cur.timer); runs.delete(key) } }
    if (command === 'stoppomodoro' || ['stop', 'stop', 'batal'].includes(a)) { if (!cur) return reply('Nahi maujood hai pomodoro walking.'); stop(); return reply('Pomodoro stopped. Work accha!') }
    if (['status', 'cek'].includes(a)) return reply(cur ? `${B('POMODORO')}\nFase: *${cur.phase}* • Session ${cur.cycle}/4\nSisa: ${left(cur)}` : 'Maujood nahi hai pomodoro walking.')
    if (cur) return reply(`Pomodoro abhi bhi walking (${cur.phase}, Remaining ${left(cur)}).\nHentikan: ${prefix}pomodoro stop`)
    const focus = clamp(parseInt(args[0], 10), 5, 90, 25), brk = clamp(parseInt(args[1], 10), 1, 30, 5)
    const r = { phase: 'fokus', cycle: 1, focus, brk, ends: 0, timer: null }; runs.set(key, r)
    const tag = '@' + m.sender.split('@')[0], say = (t) => sock.sendMessage(m.chat, { text: t, mentions: [m.sender] }).catch(() => {})
    const go = (phase, min) => {
      r.phase = phase; r.ends = Date.now() + min * 60000
      r.timer = setTimeout(() => {
        if (phase === 'fokus') {
          if (r.cycle >= 4) { runs.delete(key); return say(`${tag} ☾ *4 Session khatam!* Aap external normal. Rest lamba 15-30 minute ya.`) }
          say(`${tag} ⏰ Fokus khatam. *Rest ${r.brk} minute* — regangkan Body, drink air.`); go('rest', r.brk)
        } else { r.cycle++; say(`${tag} ✓ Rest khatam. *Session ${r.cycle}/4*: fokus ${r.focus} minute, shuru karein!`); go('fokus', r.focus) }
      }, min * 60000)
    }
    go('fokus', focus)
    return reply(`${B('POMODORO')} started\n┣ Fokus ${focus} minute → rest ${brk} minute\n┣ Siklus: 4 Session\n┗ Main hoga mengingatkanmu chat mein ye.\n\n_${prefix}pomodoro status • ${prefix}pomodoro stop_`)
  },
}

export default fromSpec(spec)
