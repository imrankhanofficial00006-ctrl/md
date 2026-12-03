// cr: Abdul MD
// canvas/balogo — ek file: metadata + code feature (gabungan se engine3/plugins/canvas/balogo.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "balogo",
  "command": [
    "balogo",
    "bluearchivelogo",
    "ba"
  ],
  "category": "image",
  "desc": "banayein logo Blue Archive style",
  "usage": ".balogo <textL> & <textR>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/canvas").split('\\').join('/')
module.exports = __hm.plugin("canvas/balogo", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/balogo.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const { f } = require("../../lib/ext/src/lib/haimiya-http.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
      name: 'balogo',
      alias: ['bluearchivelogo', 'ba'],
      category: 'image',
      description: 'Bana raha logo Blue Archive style',
      usage: '.balogo <textL> & <textR>',
      example: '.balogo Blue & Archive',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const input = m.text?.trim() || ''
      const parts = input.split(/[&,]/).map(s => s.trim()).filter(s => s)
  
      if (parts.length < 2) {
          return m.reply(`🎮 *ʙʟᴜᴇ ᴀʀᴄʜɪᴠᴇ ʟᴏɢᴏ*\n\n> Daalein 2 text ke liye logo\n\n> Misaal: ${m.prefix}balogo Blue & Archive`)
      }
  
      const textL = parts[0]
      const textR = parts[1]
  
      m.react('🕕')
  
      try {
  
          await sock.sendMedia(m.chat, `https://api.nexray.web.id/maker/balogo?text=${encodeURIComponent(textL)} ${encodeURIComponent(textR)}`, null, m, {
              type: 'image',
          })
  
          m.react('✅')
  
      } catch (error) { globalThis.__haimiyaCatch?.(error);
          m.react('☢')
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
