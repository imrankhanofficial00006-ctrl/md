// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'tool_newyear',
  command: ["newyear", "nayasaal"],
  category: 'tools',
  emoji: '🎆',
  desc: "Agle Naye Saal mein kitne din baqi hain",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const now = new Date()
      const next = new Date(now.getFullYear() + 1, 0, 1)
      const diff = next - now
      const d = Math.floor(diff / 86400000), h = Math.floor((diff % 86400000) / 3600000)
      return reply(`🎆 *Naye Saal (${now.getFullYear()+1}) ka Countdown:*\n*${d} din* aur *${h} ghante* baqi hain!`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
