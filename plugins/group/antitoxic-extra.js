// cr: Abdul MD
// group/antitoxic — ek file: metadata + code feature (gabungan se engine3/plugins/group/antitoxic.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "toxic",
  "command": [
    "toxic",
    "antitoxik"
  ],
  "category": "group",
  "desc": "Anti Word toxic Group mein (on/off)",
  "usage": ".toxic",
  "owner": false,
  "group": true,
  "admin": true,
  "botAdmin": false,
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
module.exports = __hm.plugin("group/antitoxic", __meta, async function () {
  return require("../../lib/ext/plugins/e3/group/antitoxic.js")
})
