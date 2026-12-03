// cr: Abdul MD
// main/saluranbot — ek file: metadata + code feature (gabungan se engine7/plugins/main/saluranbot.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "Channel",
  "command": [
    "saluran",
    "channel",
    "ch",
    "joinch"
  ],
  "category": "info",
  "desc": "Join Channel Official Abdul MD 😈",
  "usage": ".saluran",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/main").split('\\').join('/')
module.exports = __hm.plugin("main/saluranbot", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/saluranbot.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  const pluginConfig = {
      name: 'saluran',
      alias: ['channel','ch','joinch'],
      category: 'info',
      description: 'Join Channel Official Abdul MD 😈',
      usage: '.saluran',
      cooldown: 5,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
  
      const chBot = 'https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d'
      const chOwner = 'https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d'
      const chSticker = 'https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d'
  
      // 🖼️ lein tasveer
      const imgPath = path.join(process.cwd(), 'assets', 'images', 'haimiya2.jpg')
      let imageBuffer = null
  
      if (fs.existsSync(imgPath)) {
          imageBuffer = fs.readFileSync(imgPath)
      } else {
          return m.reply('❌ Tasveer haimiya2.jpg nahi mila mein assets/images/')
      }
  
      const caption = 
  `╭━━━〔 💗 Abdul MD CHANNEL 💗 〕━━━⬣
 ┃
 ┃ Ara ara~ 😏
 ┃ Aap chahte hain Fixed paas denganku na, darling?
 ┃
 ┃ Mat pahunch gaya ketinggalan info important ya…
 ┃ Main nahi pasand agar aap telat pata koi cheez 😌
 ┃
 ┣━━━〔 📢 MANDATORY MEIN FOLLOW KAREIN 〕━━━⬣
 ┃ 💗 Channel Bot (MANDATORY)
 ┃ Jagah update, info, aur feature naya!
 ┃
 ┃ ⚠️ Nahi join?
 ┃ ➜ Feature sakta hai dibatasi 😈
 ┃
 ┣━━━〔 🌸 OPTIONAL 〕━━━⬣
 ┃ 👑 Channel Owner
 ┃ Dekhein update & behind the scene~
 ┃
 ┃ 🎭 Channel Sticker Abdul MD
 ┃ Taake chat aap makin Alive 💕
 ┃
 ╰━━━⬣
 “Agar aap mengabaikanku…
 main sakta hai sirf mengabaikanmu bhi, darling 😌💔”
 `
  
      try {
  
          await sock.sendMessage(m.chat, {
              image: imageBuffer,
              caption: caption,
              footer: 'Abdul MD 💗',
              interactiveButtons: [
                  {
                      name: 'cta_url',
                      buttonParamsJson: JSON.stringify({
                          display_text: '💗 Join Channel Bot',
                          url: chBot
                      })
                  },
                  {
                      name: 'cta_url',
                      buttonParamsJson: JSON.stringify({
                          display_text: '👑 Channel Owner',
                          url: chOwner
                      })
                  },
                  {
                      name: 'cta_url',
                      buttonParamsJson: JSON.stringify({
                          display_text: '🎭 Sticker Abdul MD',
                          url: chSticker
                      })
                  }
              ]
          }, { quoted: m })
  
      } catch (err) {
          console.log(err)
          m.reply('❌ Nakaam bhejein Channel 😢')
      }
  
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
