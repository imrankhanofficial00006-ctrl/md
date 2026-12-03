// cr: Abdul MD
// group/mampir — ek file: metadata + code feature (gabungan se engine1/plugins/group/mampir.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "mampir",
  "command": [
    "mampir",
    "dateng",
    "sayhi"
  ],
  "category": "group",
  "desc": "🌸 Abdul MD Style - Invite tamam Member mampir ke VT naya! (Admin Only, tag admin Sender)",
  "usage": ".mampir <link VT TikTok>",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/mampir", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/mampir.js'
  const module = { exports: {} }; const exports = module.exports;
  const { findParticipantByNumber } = require("../../lib/ext/src/lib/lidHelper.js")
  
  const pluginConfig = {
      name: 'mampir',
      alias: ['dateng', 'sayhi'],
      category: 'group',
      description: '🌸 Abdul MD Style - Invite sab member mampir ke VT naya! (Admin Only, tag admin Sender)',
      usage: '.mampir <link VT TikTok>',
      example: '.mampir https://vt.tiktok.com/ZSHPuRJLD/',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 10,
      isEnabled: true,
      isAdmin: true,      // ✅ Sirf admin jo sakta hai istemal karein
      isBotAdmin: true    // ✅ Bot zaroori hai admin ke liye mention sab
  }
  
  async function handler(m, { sock }) {
      try {
          if (!m.isGroup) return
  
          // Istemal karein pengecekan se nateeja serialize Handler.js
          if (!m.isBotAdmin) return m.reply('⚠️ *Eh eh~* Bot zaroori hai toh admin ke liye sakta hai mention sab 😝~ 🌸')
          
          // Pengecekan admin Sender
          if (!m.isAdmin && !m.isOwner) return m.reply('⚠️ Hehe~ sirf admin jo ijazat istemal karein ye 😘')
  
          const link = m.args?.[0]
          if (!link || !link.includes('vt.tiktok.com')) {
              return m.reply('💡 Use karein link VT TikTok jo valid ya~\n✨ Example: .mampir https://vt.tiktok.com/ZSHPuRJLD/')
          }
  
          const groupMeta = await sock.groupMetadata(m.chat)
          const mentions = groupMeta.participants.map(u => u.id)
                  // Tag admin Sender
          const adminTag = `@${m.sender.split('@')[0]}`
  
          // 20+ paigham random Abdul MD style
          const messages = [
              `🌸 Hehe~ Senpai & dost-dost! Yuk mampir dekhein VT naya ye 😘\n${link}\n💌 se admin ${adminTag}`,
              `🎀 Oho~ sab! Maujood hai VT fresh ye, mat pahunch gaya ketinggalan 💖\n${link}\n💌 se admin ${adminTag}`,
              `💫 Hai sab kuch~ Abdul MD ngajak mampir VT naya ye 🌟\n${link}\n💌 se admin ${adminTag}`,
              `🌟 UwU~ VT naya ho chuka Ready! Chalein mampir aur muskurahat bareng 😝\n${link}\n💌 se admin ${adminTag}`,
              `💖 Salam Salam~ Mat pahunch gaya kelewatan VT mazedar ye! Hehe 🌸\n${link}\n💌 se admin ${adminTag}`,
              `✨ Wahai senpai & dost-dost! VT naya ho chuka tayang, mampir yuk 💕\n${link}\n💌 se admin ${adminTag}`,
              `🌈 Hehe~ Maujood hai VT naya jo funny bohot ye, mat pahunch gaya kelewatan! 😘\n${link}\n💌 se admin ${adminTag}`,
              `🎀 Omo~ VT fresh se admin, Ready-Ready gemes ya! 🌸\n${link}\n💌 se admin ${adminTag}`,
              `💫 Yuk sab~ Abdul MD ngajak mampir VT naya! 🌟\n${link}\n💌 se admin ${adminTag}`,
              `🌟 UwU~ Mat pahunch gaya kelewatan VT naya jo cute ye 💖\n${link}\n💌 se admin ${adminTag}`,
              `💖 Hai sab kuch~ Maujood hai surprise VT naya ye! Muskurahat pehle 😝\n${link}\n💌 se admin ${adminTag}`,
              `🌸 Hehe~ Senpai, VT naya ho chuka hadir! Yuk mampir 💕\n${link}\n💌 se admin ${adminTag}`,
              `🎀 Oho~ VT naya Ready bana raha din aap sab zyada ceria! 😘\n${link}\n💌 se admin ${adminTag}`,
              `💫 Salam sab~ Mat pahunch gaya VT ye terlewat ya 🌟\n${link}\n💌 se admin ${adminTag}`,
              `🌟 UwU~ Abdul MD ngajak sab mampir VT naya 💖\n${link}\n💌 se admin ${adminTag}`,
              `💖 Hai senpai & dost-dost~ Maujood hai VT funny naya ye! Hehe 🌸\n${link}\n💌 se admin ${adminTag}`,
              `✨ Chalein mampir! VT naya Ready banayein muskurahat aap sab chauda 😝\n${link}\n💌 se admin ${adminTag}`,
              `🌈 Oho~ Mat bhool gaya mampir dekhein VT Latest! Hehe 💕\n${link}\n💌 se admin ${adminTag}`,
              `🎀 Hehe~ VT fresh se admin ho chuka online! Yuk check karein bareng 🌟\n${link}\n💌 se admin ${adminTag}`,
              `💫 Salam sab! Abdul MD ngajak mampir VT naya jo gemesin 😘\n${link}\n💌 se admin ${adminTag}`,
              `🌟 UwU~ Senpai mat pahunch gaya ketinggalan VT funny ye 💖\n${link}\n💌 se admin ${adminTag}`,
              `💖 Hehe~ Chalein mampir, maujood hai VT naya jo super cute ye! 🌸\n${link}\n💌 se admin ${adminTag}`,
              `✨ Hai sab~ Mat lewatkan VT naya jo mazedar bohot 😝\n${link}\n💌 se admin ${adminTag}`
          ]
  
          const randMsg = messages[Math.floor(Math.random() * messages.length)]
  
           // Add karein Sender ke mein list mention agar tag- Blue/on
          if (!mentions.includes(m.sender)) {
              mentions.push(m.sender)
          }
  
          // Bhejein paigham ke sath mentions jo ho chuka digabung (sab member + Sender)
          await sock.sendMessage(m.chat, { 
              text: randMsg, 
              mentions: mentions 
          }, { quoted: m })
  
      } catch (error) {
          await m.reply(`⚠️ Aduh! Error 😅\n> ${error.message}\n💡 Check karein Connection & koshish karein dobara ya~ 🌸`)
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
