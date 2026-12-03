// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'txt_slugify',
  command: ["slugify"],
  category: 'tools',
  emoji: '🧰',
  desc: "Text ko clean URL slug mein badlein",
  usage: "<text>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const t = (text || '').trim()
      if (!t) return reply(`Text likhein.\nMisaal: *${prefix}slugify Salam Abdul MD*`)
      const out = t.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
      return reply(`╭───「 🧰 *SLUGIFY* 」\n${out}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
