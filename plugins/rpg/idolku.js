// cr: Abdul MD
// rpg/idolku — ek file: metadata + code feature (gabungan se engine1/plugins/rpg/idolku.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "idolku",
  "command": [
    "idolku",
    "oshi",
    "panggung",
    "karirai"
  ],
  "category": "rpg",
  "desc": "Karir idol ala Abdul MD — stage, rank, showdown, aur baqi",
  "usage": ".idolku <profile/stage/rank/showdown/help>",
  "owner": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/idolku", __meta, async function () {
  return require("../../lib/ext/plugins/e1/rpg/idolku.js")
})
