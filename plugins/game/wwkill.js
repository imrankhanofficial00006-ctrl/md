// cr: Abdul MD
// game/wwkill — ek file: metadata + code feature (gabungan se engine3/plugins/game/wwkill.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "wwkill",
  "command": ["wolfkill", "wk"],
  "category": "game",
  "desc": "Werewolf night action - Kill target",
  "usage": ".wwkill <nomor>",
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
module.exports = __hm.plugin("game/wwkill", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/wwkill.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { nightActionHandler } = require("../../lib/ext/plugins/e3/game/werewolf.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
      name: 'wwkill',
      alias: ['wolfkill', 'wk'],
      category: 'game',
      description: 'Werewolf night action - Kill target',
      usage: '.wwkill <number>',
      example: '.wwkill 2',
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
          console.error('[WWKILL ERROR]', error)
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
