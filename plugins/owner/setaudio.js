// cr: Abdul MD
// media/setaudio — ek file: metadata + code feature (gabungan se engine7/plugins/media/setaudio.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "setaudio",
  "command": [
    "setaudio"
  ],
  "category": "owner",
  "desc": "Abdul MD Feature",
  "usage": "",
  "owner": true,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/media").split('\\').join('/')
module.exports = __hm.plugin("media/setaudio", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/setaudio.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  
  const pluginConfig = {
    name: "setaudio",
    alias: [],
    category: "audio",
    description: "Abdul MD Feature",
    usage: "",
    example: "",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock, prefix, command }) {
      const conn = sock;
      const usedPrefix = prefix || m.prefix || ".";
    try {
      const quoted = m.quoted || m
      const mime = quoted?.mimetype || ''
  
      if (!mime.startsWith('audio/')) return m.reply(`Bhejein/reply audio pehle!\nMisaal: reply audio phir type karein *${usedPrefix}${command}*`)
  
      const filePath = '../../media/tes.mp3'
      const buffer = await quoted.download()
  
      fs.writeFileSync(filePath, buffer)
      m.reply('✅ Audio menu kamyab diupdate!')
  
    } catch (e) {
      console.error(e)
      m.reply('Error: ' + e.message)
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
