// cr: Abdul MD
// Habit tracker: Habit Daily + streak + progres 7 din
import { asisten as K } from '../../lib/core/data.js'
import { B } from '../../lib/core/data.js'
import { fromSpec } from '../../lib/platform/wa.js'
const streakOf = (days) => { const s = new Set(days); let c = K.dayKey(); if (!s.has(c)) c = K.addDays(c, -1); let n = 0; while (s.has(c)) { n++; c = K.addDays(c, -1) } return n }
const week = (days) => { const s = new Set(days); let o = ''; for (let i = 6; i >= 0; i--) o += s.has(K.addDays(K.dayKey(), -i)) ? '■' : '□'; return o }

const spec = {
  name: 'habit', alias: [], category: 'asisten', noLimit: true, cmds: ['habit'],
  desc: 'Habit tracker: wake up Habit Daily ke sath streak aur progres 7 din',
  run: async ({ m, args, prefix, reply }) => {
    const sub = (args[0] || 'list').toLowerCase(), list = K.get(m.sender, 'habits', []), today = K.dayKey()
    if (['tambah', 'add', 'baru'].includes(sub)) {
      const name = args.slice(1).join(' ').trim().slice(0, 60)
      if (!name) return reply(`✕ Likhein naam kebiasaannya.\nMisaal: ${prefix}habit add karein Sports`)
      if (list.length >= 15) return reply('✕ Max 15 Habit. Delete karein ghalat ek pehle.')
      list.push({ name, days: [], created: today }); K.set(m.sender, 'habits', list)
      return reply(`✓ Habit *${name}* shamil kiya gaya.\n_Centang har din: ${prefix}habit check karein ${list.length}_`)
    }
    if (['cek', 'done', 'centang', 'check'].includes(sub)) {
      const no = parseInt(args[1], 10)
      if (!no || no < 1 || no > list.length) return reply(`✕ Number ghalat hai. Dekhein ${prefix}habit list`)
      const h = list[no - 1]
      if (h.days.includes(today)) { h.days = h.days.filter(d => d !== today); K.set(m.sender, 'habits', list); return reply(`↩ Centang din ye ke liye *${h.name}* cancelled.`) }
      h.days.push(today); h.days = h.days.slice(-400); K.set(m.sender, 'habits', list)
      const st = streakOf(h.days)
      return reply(`✓ *${h.name}* khatam din ye!\n┣ ${B('Streak')} : ${st} Day${st >= 30 ? ' ★★★' : st >= 7 ? ' ★' : ''}\n┗ ${B('7 Day')} : ${week(h.days)}`)
    }
    if (['hapus', 'del', 'delete'].includes(sub)) {
      const no = parseInt(args[1], 10)
      if (!no || no < 1 || no > list.length) return reply('✕ Number ghalat hai.')
      const [r] = list.splice(no - 1, 1); K.set(m.sender, 'habits', list)
      return reply(`Habit *${r.name}* delete kiya gaya.`)
    }
    if (!list.length) return reply(`☾ ${B('HABIT TRACKER')}\n\nAbhi nahi maujood hai Habit.\nStart karein: ${prefix}habit add karein <naam>`)
    const done = list.filter(h => h.days.includes(today)).length
    let t = `☾ ${B('HABIT TRACKER')}\n${K.bar(done / list.length)} ${done}/${list.length} din ye\n\n`
    list.forEach((h, i) => { t += `${h.days.includes(today) ? '◆' : '◇'} *${i + 1}. ${h.name}*\n   ${B('streak')} ${streakOf(h.days)} Day ${week(h.days)}\n` })
    return reply(t + `\n_${prefix}habit check karein <no> • ${prefix}habit delete karein <no>_`)
  },
}

export default fromSpec(spec)
