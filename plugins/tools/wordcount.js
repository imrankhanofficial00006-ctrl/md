// cr: Abdul MD
'use strict'
module.exports = {
  name: 'wordcount',
  command: ['wordcount', 'ginti'],
  category: 'tools',
  emoji: '📝',
  desc: 'Text mein alfaaz, huroof aur lines ki ginti karein',
  usage: '<text>',
  run: async ({ text, prefix, reply }) => {
    const t = (text || '').trim()
    if (!t) return reply(`Text likhein.\nMisaal: *${prefix}ginti Salam Abdul MD kaise ho?*`)
    const words = t.split(/\s+/).filter(Boolean).length
    const lines = t.split(/\r?\n/).length
    const chars = t.length
    const mins = Math.max(1, Math.ceil(words / 200))
    return reply([
      '╭───「 📝 *TEXT GINTI* 」',
      `│ ▸ *Alfaaz (Words)* : ${words}`,
      `│ ▸ *Huroof (Chars)* : ${chars}`,
      `│ ▸ *Lines*          : ${lines}`,
      `│ ▸ *Parhne Ka Waqt* : ~${mins} min`,
      '╰──────────────────────────'
    ].join('\n'))
  }
}
