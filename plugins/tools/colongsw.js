// cr: Abdul MD
// tools/colongsw — ek file: metadata + code feature (gabungan se engine7/plugins/tools/colongsw.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "colongsw",
  "command": [
    "colongsw",
    "ambilsw"
  ],
  "category": "tools",
  "desc": "Lein SW sirf jo mention Group",
  "usage": ".colongsw (reply sw mention)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/colongsw", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/colongsw.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'colongsw',
      alias: ['ambilsw'],
      category: 'tools',
      description: 'Lein SW sirf jo mention group',
      usage: '.colongsw (reply sw mention)',
      example: '.colongsw',
      cooldown: 5,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
  
      if (!m.quoted) {
          return m.reply(
  `╭━━〔 💖 Abdul MD SW STEALER 〕━━⬣
 ┃
 ┃ Ehh darling 😳
 ┃ reply status jo mention group pehle yaa~
 ╰━━━━━━━━━━━━━━━━⬣`)
      }
  
      try {
  
          let q = m.quoted
  
          // 🔥 UNWRAP
          let msg = q.message || {}
  
          if (msg?.ephemeralMessage) msg = msg.ephemeralMessage.message
          if (msg?.viewOnceMessage) msg = msg.viewOnceMessage.message
          if (msg?.viewOnceMessageV2) msg = msg.viewOnceMessageV2.message
  
          // 🔥 CONTEXT FIX
          const context =
              msg?.extendedTextMessage?.contextInfo ||
              msg?.imageMessage?.contextInfo ||
              msg?.videoMessage?.contextInfo ||
              {}
  
          const mentioned = context?.mentionedJid || []
  
          const isStatus = q.key?.remoteJid === 'status@broadcast'
          const isMentionGroup = mentioned.includes(m.chat)
  
          if (!isStatus || !isMentionGroup) {
              return m.reply(
  `╭━━〔 ❌ Abdul MD NOTICE 〕━━⬣
  ┃
  ┃ Ihh ye nahi hai SW jo mention group 😤
  ┃ mat asal colong yaa darling 😳
  ╰━━━━━━━━━━━━━━━━⬣`)
          }
  
          m.react('💖')
  
          const type = Object.keys(msg)[0]
  
          // ===== IMAGE =====
          if (type === 'imageMessage') {
  
              const media = await q.download()
  
              await sock.sendMessage(m.chat, {
                  image: media,
                  caption:
  `╭━━〔 💖 Abdul MD Nateeja 〕━━⬣
 ┃
 ┃ 🖼️ SW kamyab main lein 🤭
 ┃ sirf banayein aap darling 😳
 ╰━━━━━━━━━━━━━━━━⬣`
              }, { quoted: m })
  
              return
          }
  
          // ===== VIDEO =====
          if (type === 'videoMessage') {
  
              const media = await q.download()
  
              await sock.sendMessage(m.chat, {
                  video: media,
                  caption:
  `╭━━〔 💖 Abdul MD Nateeja 〕━━⬣
 ┃
 ┃ 🎬 Ye SW darling 😋
 ┃ mat disebar yaa 🤫
 ╰━━━━━━━━━━━━━━━━⬣`
              }, { quoted: m })
  
              return
          }
  
          // ===== TEXT =====
          const text =
              q.text ||
              msg.conversation ||
              msg.extendedTextMessage?.text ||
              'Maujood nahi hai fill karein'
  
          await m.reply(
  `╭━━〔 💖 Abdul MD TEXT 〕━━⬣
 ┃
 ┃ 📄 Fill karein SW ye 😋
 ┃
 ┃ "${text}"
 ┃
 ┃ Mat curious bohot yaa 🤭
 ╰━━━━━━━━━━━━━━━━⬣`)
          
      } catch (e) {
  
          console.log(e)
  
          m.reply(
  `╭━━〔 ❌ Abdul MD ERROR 〕━━⬣
 ┃
 ┃ Ihh nakaam lein SW 😭
 ┃ koshish karein dobara yaa darling 😳
 ╰━━━━━━━━━━━━━━━━⬣`)
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
