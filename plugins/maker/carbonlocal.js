// cr: Abdul MD
// maker/carbonlocal — ek file: metadata + code feature (gabungan se engine7/plugins/maker/carbonlocal.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "carbonlocal",
  "command": [
    "carbonlocal",
    "carbonlv",
    "carboncanvas",
    "carbonsnap"
  ],
  "category": "maker",
  "desc": "Banayein screenshot code aesthetic jaise Carbon.now.sh (via Canvas local)",
  "usage": ".carbonlocal <kode> (ya reply Message)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 8,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/carbonlocal", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/carbonlocal.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const { generateCarbon } = require("../../lib/ext/src/lib/haimiya-carbon.js");
  const pluginConfig = {
      name: 'carbonlocal',
      alias: ['carbonlv', 'carboncanvas', 'carbonsnap'],
      category: 'maker',
      description: 'Banayein screenshot code aesthetic jaise Carbon.now.sh (via Canvas local)',
      usage: '.carbonlocal <kode> (ya reply paigham)',
      example: '.carbonlocal console.log("Hello Darling!")',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 8,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      let code = m.args.join(' ') || m.text?.trim() || ''
      
      if (m.quoted) {
          code = m.quoted.text || m.quoted.body || code
      }
      
      if (!code || code.length < 3) {
          return m.reply(
              `💕 *ᴄᴀʀʙᴏɴ ᴄᴏᴅᴇ ꜱɴᴀᴘꜱʜᴏᴛ (ʟᴏᴄᴀʟ)* 💕\n\n` +
              `╭━━━━━━━━━━━━━━━━━━━━━⬣\n` +
              `┃ ✦ *Method Istemal karein*\n` +
              `┃\n` +
              `┃   ${m.prefix}carbonlocal <kode>\n` +
              `┃   ya reply paigham ke sath .carbonlocal\n` +
              `┃\n` +
              `┃ ✦ *Example*\n` +
              `┃\n` +
              `┃   ${m.prefix}carbonlocal console.log("Hello")\n` +
              `┃\n` +
              `┃ 💗 *Abdul MD:* Chahte hain banayein screenshot code kya darling~?\n` +
              `╰━━━━━━━━━━━━━━━━━━━━━⬣`
          )
      }
      
      m.react('💕')
      await m.reply(`⏳ *ᴘʀᴏᴄᴇꜱꜱɪɴɢ...*\n\n💗 *Abdul MD:* Dobara banayein screenshot code darling~ thora intezar karein yaa 🎨`)
      
      try {
          const imageBuffer = await generateCarbon(code)
          
          await sock.sendMessage(m.chat, {
              image: imageBuffer,
              caption: `💕 *ᴄᴀʀʙᴏɴ ᴄᴏᴅᴇ (ʟᴏᴄᴀʟ)* 💕\n\n` +
                      `╭━━━━━━━━━━━━━━━━━━━━━⬣\n` +
                      `┃ ✅ *ʙᴇʀʜᴀꜱɪʟ*\n` +
                      `┃ 📝 *ᴋᴏᴅᴇ*: ${code.length > 50 ? code.substring(0, 50) + '...' : code}\n` +
                      `┃\n` +
                      `┃ 💗 *Abdul MD:* Ye hasilnya darling~ 📸\n` +
                      `╰━━━━━━━━━━━━━━━━━━━━━⬣`
          }, { quoted: m })
          
          m.react('✅')
          
      } catch (err) {
          console.error('[Carbon Canvas] Error:', err)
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
