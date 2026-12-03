// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'txt_ispalindrome',
  command: ["ispalindrome"],
  category: 'tools',
  emoji: '🧰',
  desc: "Check karein ke lafz Palindrome hai ya nahi",
  usage: "<text>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const t = (text || '').trim()
      if (!t) return reply(`Text likhein.\nMisaal: *${prefix}ispalindrome Salam Abdul MD*`)
      const out = (() => { const s=t.toLowerCase().replace(/[^a-z0-9]/g,''); return s===s.split('').reverse().join('') ? 'Haan, ye Palindrome hai ✅' : 'Nahi, ye Palindrome nahi hai ❌' })()
      return reply(`╭───「 🧰 *ISPALINDROME* 」\n${out}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
