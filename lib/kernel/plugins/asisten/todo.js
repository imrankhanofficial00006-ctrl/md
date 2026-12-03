// cr: Abdul MD
// List Task Private: .todo add/done/del/edit/clear/list (save hota hai per user)
import { asisten as K } from '../../lib/core/data.js'
import { B } from '../../lib/core/data.js'
import { fromSpec } from '../../lib/platform/wa.js'
const spec = {
  name: 'todo', alias: [], category: 'asisten', noLimit: true, cmds: ['todo'],
  desc: 'List Task Private: .todo add <tugas> • done <no> • del <no> • edit <no> <text> • clear',
  run: async ({ m, args, prefix, reply }) => {
    const list = K.get(m.sender, 'todo', []), sub = (args[0] || 'list').toLowerCase(), no = parseInt(args[1], 10)
    const ok = () => no >= 1 && no <= list.length
    const save = () => K.set(m.sender, 'todo', list)
    if (['add', 'add karein', 'baru'].includes(sub)) {
      let t = args.slice(1).join(' ').trim().slice(0, 120); if (!t) return reply(`✕ Likhein tugasnya.\nMisaal: ${prefix}todo add Pay karein Electricity !`)
      if (list.length >= 40) return reply('✕ Max 40 Task. Delete karein jo khatam ke sath ' + prefix + 'todo clear')
      const hi = /!\s*$/.test(t); t = t.replace(/\s*!\s*$/, '')
      list.push({ t, d: 0, hi, at: K.dayKey() }); save()
      return reply(`✓ Shamil kiya gaya: *${t}*${hi ? ' (penting)' : ''}\n_Total ${list.length} tugas_`)
    }
    if (['done', 'complete', 'cek'].includes(sub)) { if (!ok()) return reply('✕ Number ghalat hai.'); list[no - 1].d = list[no - 1].d ? 0 : 1; save(); return reply(list[no - 1].d ? `◆ Khatam: *${list[no - 1].t}*` : `◇ Opened dobara: *${list[no - 1].t}*`) }
    if (['del', 'hapus'].includes(sub)) { if (!ok()) return reply('✕ Number ghalat hai.'); const [r] = list.splice(no - 1, 1); save(); return reply(`Delete kiya gaya: *${r.t}*`) }
    if (sub === 'edit') { const t = args.slice(2).join(' ').trim().slice(0, 120); if (!ok() || !t) return reply(`Format: ${prefix}todo edit <no> <text naya>`); list[no - 1].t = t; save(); return reply('Diperbarui.') }
    if (['clear', 'bersih'].includes(sub)) { const n = list.filter(x => x.d).length; K.set(m.sender, 'todo', list.filter(x => !x.d)); return reply(`${n} Task khatam cleaned.`) }
    if (!list.length) return reply(`${B('TODO')}\nAbhi nahi maujood hai Task.\nAdd karein: ${prefix}todo add <tugas> (akhiri ke sath ! ke liye important)`)
    const done = list.filter(x => x.d).length
    return reply(`${B('TODO')}  ${K.bar(done / list.length)} ${done}/${list.length}\n─────────────────────\n` + list.map((x, i) => `${x.d ? '◆' : '◇'} ${i + 1}. ${x.d ? '~' + x.t + '~' : x.t}${x.hi && !x.d ? ' ★' : ''}`).join('\n') + `\n\n_${prefix}todo done <no> • del <no> • clear_`)
  },
}

export default fromSpec(spec)
