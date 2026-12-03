// cr: Abdul MD
// tools/mikutalk — ek file: metadata + code feature (gabungan se engine7/plugins/tools/mikutalk.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "mikutalk",
  "command": [
    "mikutalk"
  ],
  "category": "tools",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/mikutalk", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/mikutalk.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const fetch = __hmDef(require("node-fetch"));
  
  const pluginConfig = {
    name: "mikutalk",
    alias: [],
    category: "tools",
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
  
  async function handler(m, { sock, text, command }) {
      const conn = sock;
    let apikey = 'planaai'
    if (!text) throw `Bhejein text jo chahte hain diucapkan Miku!\n\nMisaal: .${command} Haloo Abdul MD`
    
    await m.react('🎶')
    
    try {
      let res = await fetch(`https://www.sankavolereii.my.id/anime/ttsmiku?apikey=${apikey}&text=${encodeURIComponent(text)}`)
      if (!res.ok) throw await res.text()
  
      let buffer = await res.buffer()
      await conn.sendFile(m.chat, buffer, 'miku.mp3', `🎶 Miku ho chuka baat karein: ${text}`, m)
      await m.react('✅')
  
    } catch (e) {
      console.error(e)
      await m.reply('❌ Nakaam fetch kar raha hai audio se API.')
      await m.react('❌')
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
