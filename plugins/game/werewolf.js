// cr: Abdul MD
// game/werewolf — ek file: metadata + code feature (gabungan se engine3/plugins/game/werewolf.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "werewolf",
  "command": ["wwgc"],
  "category": "game",
  "desc": "Main Werewolf Game saath player doosra",
  "usage": ".ww <create|join|start|vote|player|exit|delete>",
  "owner": false,
  "group": true,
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
module.exports = __hm.plugin("game/werewolf", __meta, async function () {
  return require("../../lib/ext/plugins/e3/game/werewolf.js")
})
