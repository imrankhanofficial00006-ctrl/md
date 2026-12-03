// cr: Abdul MD
// owner/gamemode — ek file: metadata + code feature (gabungan se engine1/plugins/owner/gamemode.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "gamemode",
  "command": [
    "gamemode",
    "gm",
    "setrole"
  ],
  "category": "owner",
  "desc": "Set role user: creative (owner), survival (user normal), spectator (diabaikan bot)",
  "usage": ".gamemode @user/Number <creative|c|survival|s|spectator|sp>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/gamemode", __meta, async function () {
  return require("../../lib/ext/plugins/e1/owner/gamemode.js")
})
