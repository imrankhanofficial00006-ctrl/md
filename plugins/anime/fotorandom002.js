// cr: Abdul MD
// anime/fotorandom002 — ek file: metadata + code feature (gabungan se engine7/plugins/anime/fotorandom002.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "fotorandom002",
  "command": [
    "fotorandom002",
    "fotoabdul",
    "randomfotozero"
  ],
  "category": "anime",
  "desc": "Abdul MD random image 💗",
  "usage": ".foto-randomabdul",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/anime").split('\\').join('/')
module.exports = __hm.plugin("anime/fotorandom002", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fotorandom002.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  
  const pluginConfig = {
    name: 'fotorandom002',
    alias: ['fotoabdul','randomfotozero'],
    category: 'anime',
    description: 'Abdul MD random image 💗',
    usage: '.foto-randomabdul',
    isEnabled: true,
    cooldown: 5
  }
  
  async function handler(m, { sock }) {
  
  const folderPath = path.join(process.cwd(), 'assets', 'foto-haimiya-random')
  
  // check karein folder
  if (!fs.existsSync(folderPath)) {
      return m.reply('❌ Folder Abdul MD abhi nahi maujood hai, darling...')
  }
  
  // lein file
  const files = fs.readdirSync(folderPath)
  
  const images = files.filter(file =>
      file.endsWith('.jpg') ||
      file.endsWith('.jpeg') ||
      file.endsWith('.png') ||
      file.endsWith('.webp')
  )
  
  // agar khali
  if (images.length === 0) {
      return m.reply('📂 Photo Abdul MD abhi bhi khali... main toh kesepian 😢')
  }
  
  // random file
  const randomFile = images[Math.floor(Math.random() * images.length)]
  const filePath = path.join(folderPath, randomFile)
  
  // 💗 caption random ala Abdul MD
  const captions = [
  "Darling… kamu manggil aku? 😈",
  "Main sirf ke paas hai aap loh 💕",
  "Mat dekhein doosra ya… main jealous 😠",
  "Ara ara~ aap pasand main ya? 😏",
  "Main khoobsurat aaj na? 💗",
  "Aap nahi bakal ninggalin main na...? 🥺",
  "Kalo kamu pergi… aku marah 😈🔥"
  ]
  
  const randomCaption = captions[Math.floor(Math.random() * captions.length)]
  
  // 💫 react pehle taake Alive
  await m.react('💗')
  
  // bhejein
  await sock.sendMessage(m.chat, {
  image: fs.readFileSync(filePath),
  caption: `╭━━━〔 💗 Abdul MD RANDOM 💗 〕━━━⬣
  ┃
  ┃ ${randomCaption}
  ┃
  ┃ 📸 File : ${randomFile}
  ┃ 💞 Mode : Waifu Chalu hai
  ┃
  ╰━━━━━━━━━━━━━━━━━━⬣`
  }, { quoted: m })
  
  }
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
