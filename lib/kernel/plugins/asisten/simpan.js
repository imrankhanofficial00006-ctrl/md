// cr: Abdul MD
// Penyimpan note tez (key → fill karein) per user: .save karein, .ambil, .daftarsimpan, .hapussimpan
import { asisten as K } from '../../lib/core/data.js'
import { B } from '../../lib/core/data.js'
import { fromSpec } from '../../lib/platform/wa.js'
const spec = {
  name: 'simpan', alias: ['ambil', 'daftarsimpan', 'hapussimpan', 'snippet'], category: 'asisten', noLimit: true, cmds: ['simpan'],
  desc: 'Save karein text/note tez: .save karein <key> <isi>, .ambil <key>, .daftarsimpan, .hapussimpan <key>',
  run: async ({ m, args, command, prefix, reply }) => {
    const db = K.get(m.sender, 'snip', {}), key = (args[0] || '').toLowerCase().slice(0, 30)
    if (command === 'daftarsimpan') { const ks = Object.keys(db); return reply(ks.length ? `${B('NOTE SAVED')} (${ks.length})\n` + ks.map(k => `• ${k}  _(${db[k].length} huruf)_`).join('\n') + `\n\n_${prefix}lein <key>_` : `Abhi nahi maujood hai note. Save karein: ${prefix}save karein <key> <isi>`) }
    if (command === 'simpan' || command === 'snippet') {
      let val = args.slice(1).join(' ').trim() || (m.quoted && (m.quoted.text || m.quoted.caption)) || ''
      if (!key || !val) return reply(`Format: ${prefix}save karein <key> <isi>\nya reply paigham: ${prefix}save karein <key>`)
      if (!db[key] && Object.keys(db).length >= 50) return reply('✕ Max 50 note. Delete karein pehle ke sath ' + prefix + 'hapussimpan <kunci>')
      db[key] = val.slice(0, 2000); K.set(m.sender, 'snip', db)
      return reply(`✓ Saved ke taur par *${key}*. Lein: ${prefix}lein ${key}`)
    }
    if (!key) return reply(`Format: ${prefix}${command} <key>`)
    if (command === 'hapussimpan') { if (!db[key]) return reply('Key nahi mila.'); delete db[key]; K.set(m.sender, 'snip', db); return reply(`Delete kiya gaya: *${key}*`) }
    const hit = db[key] !== undefined ? key : Object.keys(db).find(k => k.startsWith(key))
    return reply(hit ? db[hit] : `Key "${key}" nahi maujood hai. Dekhein: ${prefix}daftarsimpan`)
  },
}

export default fromSpec(spec)
