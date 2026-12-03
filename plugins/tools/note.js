// cr: Abdul MD
const { createStore } = require('../../lib/store')
const { userOf } = require('../../lib/utils')

const store = createStore('notes', {})
const MAX = 50

module.exports = {
  name: 'note',
  command: ['note', 'catat', 'notes'],
  category: 'tools',
  desc: 'Note Private',
  usage: 'add <text> | list | del <no> | clear',
  run: async ({ sender, args, body, prefix, reply }) => {
    const id = userOf(sender)
    const notes = (store.data[id] = store.data[id] || [])
    const sub = (args[0] || 'list').toLowerCase()

    if (sub === 'add' || sub === 'tambah') {
      const text = body.match(/^\S+\s+\S+\s+([\s\S]+)/)?.[1]?.trim()
      if (!text) return reply(`Misaal: ${prefix}note add khareedein Milk`)
      if (notes.length >= MAX) return reply(`Note bhara hua (Max ${MAX}). Delete karein pehle ke sath ${prefix}note del <no>.`)
      notes.push({ text: text.slice(0, 500), time: Date.now() })
      store.save()
      return reply(`Note #${notes.length} disimpan.`)
    }

    if (sub === 'del' || sub === 'hapus') {
      const n = parseInt(args[1], 10)
      if (!n || n < 1 || n > notes.length) return reply('Number note ghalat hai.')
      notes.splice(n - 1, 1)
      store.save()
      return reply(`Note #${n} delete kiya gaya.`)
    }

    if (sub === 'clear') {
      store.data[id] = []
      store.save()
      return reply('Sab note delete kiya gaya.')
    }

    if (!notes.length) return reply(`Abhi nahi maujood hai note. Add karein ke sath ${prefix}note add <text>`)
    await reply(['*CATATAN KAMU*', '', ...notes.map((n, i) => `${i + 1}. ${n.text}`)].join('\n'))
  }
}
