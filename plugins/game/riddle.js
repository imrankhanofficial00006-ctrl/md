// cr: Abdul MD
// game/riddle — ek file: metadata + code feature (gabungan se engine8/plugins/game/riddle.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "riddle",
  "command": [
    "rd",
    "tebaktebak",
    "riddles"
  ],
  "category": "game",
  "desc": "Riddle/tebak-tebakan",
  "usage": "",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/game").split('\\').join('/')
module.exports = __hm.plugin("game/riddle", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/riddle.js'
  const __hmExports = {};
  const { games } = require("../../lib/ext/src/lib/haimiya-games.e8.js");
  
  games.register('riddle', {
      alias: ['rd', 'tebaktebak', 'riddles'],
      emoji: '❓',
      title: 'RIDDLE',
      description: 'Riddle/tebak-tebakan'
  })
  
  const { config: pluginConfig, handler, answerHandler } = games.createPlugin('riddle')
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "answerHandler", { enumerable: true, get: () => answerHandler });
  return __hmExports
})
