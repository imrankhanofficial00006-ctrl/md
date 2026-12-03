// cr: Abdul MD
// ai/roboguru — ek file: metadata + code feature (gabungan se engine7/plugins/ai/roboguru.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "roboguru",
  "command": [
    "roboguru"
  ],
  "category": "ai",
  "desc": "Abdul MD Feature",
  "usage": "",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/roboguru", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/roboguru.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const fetch = __hmDef(require("node-fetch"));
  
  const pluginConfig = {
    name: "roboguru",
    alias: [],
    category: "ai",
    description: "Abdul MD Feature",
    usage: "",
    example: "",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock, text, prefix, command }) {
      const conn = sock;
      const usedPrefix = prefix || m.prefix || ".";
    if (!text) {
      return m.reply(`Misaal: ${usedPrefix + command} 1+1`)
    }
  
    await conn.sendMessage(m.chat, {
      react: { text: '🕒', key: m.key }
    })
  
    try {
      let url = API('lol', '/api/roboguru', {
        query: text,
        grade: 'sma',
        subject: 'history'
      })
  
      let res = await fetch(url)
      let json = await res.json()
  
      if (json.status !== 200 || !json.result?.length) {
        return m.reply('Nahi mila jawab ke liye sawal wo')
      }
  
      let q = json.result[0].question
      let a = json.result[0].answer
  
      let msg = `📘 *RoboGuru*\n\n*Sawal:*\n${q}\n\n*Jawaban:*\n${a}`
  
      m.reply(msg)
  
    } catch (e) {
      m.reply('Koi error aa gaya hai waqt fetch kar raha hai data se Lolhuman')
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
