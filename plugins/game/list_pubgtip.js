// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'list_pubgtip',
  command: ["pubgtip"],
  category: 'game',
  emoji: '🔫',
  desc: "PUBG Mobile pro tips Roman Urdu mein",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const arr = ["Close range fight mein hip-fire aur jiggle movement ka istemal karein.", "Hamesha bag mein kam az kam 4 smoke grenades rakhein — end zone mein jaan bachate hain.", "Gyroscope 'Always On' par practice karein, recoil control bohat behtar ho jata hai.", "Open field mein bina cover ke kabhi loot box na kholein.", "Headphones pehen kar khelein taake dushman ke footsteps ki sahi direction pata chale."]
      const pick = arr[Math.floor(Math.random() * arr.length)]
      return reply(`╭───「 🔫 *PUBGTIP* 」\n│ ${pick}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
