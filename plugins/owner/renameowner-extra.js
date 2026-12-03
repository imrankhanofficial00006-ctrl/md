// cr: Abdul MD
// owner/renameowner — ek file: metadata + code feature (gabungan se engine1/plugins/owner/renameowner.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "ownername",
  "command": [
    "ownername",
    "renameowner"
  ],
  "category": "owner",
  "desc": "change karein Name owner jo show Bot mein",
  "usage": ".ownername",
  "owner": true,
  "group": false,
  "admin": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/renameowner", __meta, async function () {
  return require("../../lib/ext/plugins/e1/owner/renameowner.js")
})
