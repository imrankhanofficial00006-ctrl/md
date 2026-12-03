// cr: Abdul MD
// user/level — ek file: metadata + code feature (gabungan se engine3/plugins/user/level.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "level",
  "command": [
    "level",
    "lvl",
    "ceklevel"
  ],
  "category": "profil",
  "desc": "check karein level user",
  "usage": ".level [@user]",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/user").split('\\').join('/')
module.exports = __hm.plugin("user/level", __meta, async function () {
  return require("../../lib/ext/plugins/e3/user/level.js")
})
