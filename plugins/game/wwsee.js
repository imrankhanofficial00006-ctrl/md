// cr: Abdul MD
// game/wwsee — ek file: metadata + code feature (gabungan se engine3/plugins/game/wwsee.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "wwsee",
  "command": [
    "wwsee",
    "seer",
    "vision",
    "wse"
  ],
  "category": "game",
  "desc": "Seer night action - See target role",
  "usage": ".wwsee <nomor>",
  "owner": false,
  "group": false,
  "private": true,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/game").split('\\').join('/')
module.exports = __hm.plugin("game/wwsee", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/wwsee.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { nightActionHandler } = require("../../lib/ext/plugins/e3/game/werewolf.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
      name: 'wwsee',
      alias: ['seer', 'vision', 'wse'],
      category: 'game',
      description: 'Seer night action - See target role',
      usage: '.wwsee <number>',
      example: '.wwsee 1',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: true,
      cooldown: 0,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      try {
          return await nightActionHandler(m, { sock })
      } catch (error) {
          console.error('[WWSEE ERROR]', error)
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
