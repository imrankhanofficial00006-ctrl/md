// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'list_fftip',
  command: ["fftip"],
  category: 'game',
  emoji: '🔥',
  desc: "Free Fire pro tips Roman Urdu mein",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const arr = ["One-tap headshot ke liye drag button ko smooth aur tez upar khinchein.", "Gloo wall lagane ki speed tez karein — crouch + gloo wall pro technique hai.", "Clash Squad mein team ke sath mil kar rush karein, akele na jayein.", "Sensitivity settings mein General aur Red Dot 90-100 ke darmiyan set karein.", "Cover le kar fire karein aur har shot ke baad position change karein."]
      const pick = arr[Math.floor(Math.random() * arr.length)]
      return reply(`╭───「 🔥 *FFTIP* 」\n│ ${pick}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
