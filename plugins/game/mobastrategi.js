// cr: Abdul MD
// game/mobastrategi — ek file: metadata + code feature (gabungan se engine8/plugins/game/mobastrategi.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "mobastrategi",
  "command": [
    "mobastrategi",
    "moba",
    "battlestrategi",
    "mobastra"
  ],
  "category": "game",
  "desc": "Guess karein skill Best mein situasi battle MOBA!",
  "usage": "",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/game").split('\\').join('/')
module.exports = __hm.plugin("game/mobastrategi", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/mobastrategi.js'
  const __hmExports = {};
  const { games } = require("../../lib/ext/src/lib/haimiya-games.e8.js");
  
  games.register('mobastrategi', {
      alias: ['moba', 'battlestrategi', 'mobastra'],
      emoji: '⚔️',
      title: 'MOBA STRATEGY',
      description: 'Guess karein skill Best mein situasi battle MOBA!',
      timeout: 60000,
      cooldown: 5,
      dataFile: 'mobastrategi.json',
      questionField: 'Question',
      answerField: 'Answer',
      hasImage: false,
  })
  
  const { config: pluginConfig, handler, answerHandler } = games.createPlugin('mobastrategi')
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "answerHandler", { enumerable: true, get: () => answerHandler });
  return __hmExports
})
