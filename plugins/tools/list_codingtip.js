// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'list_codingtip',
  command: ["codingtip"],
  category: 'tools',
  emoji: '💻',
  desc: "Programming aur coding tips",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const arr = ["Hamesha code likhne se pehle problem ko chhotay hisson mein divide karein.", "Git commits chhotay aur clear messages ke sath karein.", "Error message ko ghaur se parhein — 80% hal usi mein likha hota hai.", "Hardcoded secrets (.env keys) kabhi GitHub par upload na karein.", "Clean variable names rakhein taake 6 mahine baad bhi code samajh aaye."]
      const pick = arr[Math.floor(Math.random() * arr.length)]
      return reply(`╭───「 💻 *CODINGTIP* 」\n│ ${pick}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
