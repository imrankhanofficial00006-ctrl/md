// cr: Abdul MD
// game/ttc-youhu — ek file: metadata + code feature (gabungan se engine3/plugins/game/ttc-youhu.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "ttc-youhu",
  "command": [
    "ttc-youhu",
    "ttc"
  ],
  "category": "game",
  "desc": "Youhu Tic-Tac-Toe Premium",
  "usage": ".ttc",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/game").split('\\').join('/')
module.exports = __hm.plugin("game/ttc-youhu", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ttc-youhu.js'
  const __hmExports = {};
  const { sendYouhuGame } = require("../../lib/ext/plugins/e3/game/_youhu-rich.js");
  const pluginConfig = { name:'ttc-youhu', alias:['ttc'], category:'game', description:'Youhu Tic-Tac-Toe Premium', usage:'.ttc', example:'.ttc', isOwner:false, isPremium:false, isGroup:false, isPrivate:false, cooldown:5, energi:1, isEnabled:true };
  async function handler(m,{sock}) { return sendYouhuGame(m,sock,(text)=>m.reply(text),{name:'Tic-Tac-Toe Premium',file:'ttc',title:'Tic-Tac-Toe Premium',trustedSources:['pastebin.com'],useCase:'WA_BOT_MSG',forwardOrigin:'META_AI'}); }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
