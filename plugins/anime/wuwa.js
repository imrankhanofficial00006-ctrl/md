// cr: Abdul MD
// anime/wuwa — ek file: metadata + code feature (gabungan se engine7/plugins/anime/wuwa.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "wuwa",
  "command": [
    "wuwa",
    "wuwasheet",
    "wutheringwaves",
    "wuwa-sheets"
  ],
  "category": "anime",
  "desc": "Show kar raha hai sheet material Character Wuthering Waves",
  "usage": ".wuwa <nama karakter>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/anime").split('\\').join('/')
module.exports = __hm.plugin("anime/wuwa", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/wuwa.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const pluginConfig = {
      name: 'wuwa',
      alias: ['wuwasheet', 'wutheringwaves', 'wuwa-sheets'],
      category: 'anime',
      description: 'Show kar raha hai sheet material Character Wuthering Waves',
      usage: '.wuwa <naam karakter>',
      example: '.wuwa sanhua',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 1,
      isEnabled: true
  }
  
  const characters = {
      sanhua: "1102",
      baizhi: "1103",
      lingyang: "1104",
      chixia: "1202",
      encore: "1203",
      mortefi: "1204",
      calcharo: "1301",
      yinlin: "1302",
      yuanwu: "1303",
      yangyang: "1402",
      aalto: "1403",
      jiyan: "1404",
      jianxin: "1405",
      "rover-spectro": "1502",
      verina: "1503",
      taoqi: "1601",
      danjin: "1602",
      "rover-havoc": "1604"
  }
  
  async function handler(m, { sock }) {
      const args = m.args || []
      const query = args[0]?.toLowerCase()
      
      if (!query) {
          return m.reply(
              `💕 *ᴡᴜᴛʜᴇʀɪɴɢ ᴡᴀᴠᴇꜱ* 💕\n\n` +
              `╭━━━━━━━━━━━━━━━━━━━━━⬣\n` +
              `┃ ✦ *Method Istemal karein*\n` +
              `┃\n` +
              `┃   ${m.prefix}wuwa <naam karakter>\n` +
              `┃\n` +
              `┃ ✦ *Example*\n` +
              `┃\n` +
              `┃   ${m.prefix}wuwa sanhua\n` +
              `┃   ${m.prefix}wuwa jiyan\n` +
              `┃\n` +
              `┃ ✦ *List Character*\n` +
              `┃\n` +
              `╰━━━━━━━━━━━━━━━━━━━━━⬣\n` +
              `╭━━━━━━━━━━━━━━━━━━━━━⬣\n` +
              `┃ ${Object.keys(characters).join('\n┃ ')}\n` +
              `╰━━━━━━━━━━━━━━━━━━━━━⬣`
          )
      }
      
      m.react('💕')
      await m.reply(`⏳ *ᴘʀᴏᴄᴇꜱꜱɪɴɢ...*\n\n💗 *Abdul MD:* Dobara search karein sheet ${query} darling~ thora intezar karein yaa 🎮`)
      
      try {
          const charId = characters[query]
          
          if (!charId) {
              return m.reply(
                  `💔 *ᴛɪᴅᴀᴋ ᴅɪᴛᴇᴍᴜᴋᴀɴ*\n\n` +
                  `> Character *${query}* nahi mila darling~\n\n` +
                  `> *List Character:*\n${Object.keys(characters).join('\n• ')}`
              )
          }
          
          const url = `https://raw.githubusercontent.com/DEViantUA/wuthering-waves-elevation-materials/main/character/${charId}.png`
          const response = await axios.get(url, { responseType: 'arraybuffer' })
          
          if (response.status !== 200) {
              throw new Error('Nakaam fetch kar raha hai tasveer')
          }
          
          const imageBuffer = Buffer.from(response.data)
          
          await sock.sendMessage(m.chat, {
              image: imageBuffer,
              caption: `💕 *ᴡᴜᴛʜᴇʀɪɴɢ ᴡᴀᴠᴇꜱ* 💕\n\n` +
                      `╭━━━━━━━━━━━━━━━━━━━━━⬣\n` +
                      `┃ ✦ *ᴋᴀʀᴀᴋᴛᴇʀ*: ${query.toUpperCase()}\n` +
                      `┃ ✦ *ɪᴅ*: ${charId}\n` +
                      `┃\n` +
                      `┃ 💗 *Abdul MD:* Ye sheet materialnya darling~ 🎮\n` +
                      `╰━━━━━━━━━━━━━━━━━━━━━⬣`
          }, { quoted: m })
          
          m.react('✅')
          
      } catch (err) {
          console.error('[WuWa] Error:', err)
          m.react('💔')
          return m.reply(
              `💔 *ᴇʀʀᴏʀ*\n\n` +
              `> ${err.message}\n\n` +
              `> Koshish karein dobara ya darling~ 🥺`
          )
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
