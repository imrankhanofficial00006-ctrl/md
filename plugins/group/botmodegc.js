// cr: Abdul MD
// group/botmodegc — ek file: metadata + code feature (gabungan se engine1/plugins/group/botmodegc.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "botmodegc",
  "command": [
    "botmodegc",
    "setmodegc",
    "modegc"
  ],
  "category": "group",
  "desc": "Set karein mode bot ke liye Group ye",
  "usage": ".botmode <md/cpanel/pushkontak/store/otp>",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/botmodegc", __meta, async function () {
  return require("../../lib/ext/plugins/e1/group/botmodegc.js")
})
