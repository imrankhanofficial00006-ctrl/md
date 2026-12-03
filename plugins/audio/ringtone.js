// cr: Abdul MD
// music/ringtone — ek file: metadata + code feature (gabungan se engine7/plugins/music/ringtone.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "ringtone",
  "command": [
    "ringtone"
  ],
  "category": "audio",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/music").split('\\').join('/')
module.exports = __hm.plugin("music/ringtone", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ringtone.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  // plugins/ringtone.js
  // Ringtone Downloader
  // API : https://anabot.my.id
  // Author : Abdul MD
  
  const fetch = __hmDef(require("node-fetch"));
  
  const pluginConfig = {
    name: "ringtone",
    alias: [],
    category: "audio",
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
    if (!text) throw `Misaal: ${usedPrefix + command} Iphone`
  
    await m.reply('✨cihuy otw talash karein ringtone...')
  
    try {
      let url = `https://anabot.my.id/api/download/ringtone?query=${encodeURIComponent(text)}&apikey=${(global.apiKeys && global.apiKeys.anabot) || ''}`
      let res = await fetch(url)
      let json = await res.json()
  
      if (!json.success || !json.data?.result?.length) 
        throw '❌ Ringtone nahi mila.'
  
      let result = json.data.result
  
      for (let audio of result) {
        // bhejein audio normal 
        await conn.sendFile(
          m.chat,
          audio.audio,
          `${audio.title}.mpeg`,
          `🎵 *${audio.title}*`,
          m,
          false, 
          {
            mimetype: 'audio/mpeg'
          }
        )
        await new Promise(resolve => setTimeout(resolve, 1500)) // delay 1.5s biar ga spam
      }
  
    } catch (e) {
      console.error(e)
      m.reply('⚠️ Error: ' + e.message)
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
