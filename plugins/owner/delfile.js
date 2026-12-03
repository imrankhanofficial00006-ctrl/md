// cr: Abdul MD
// owner/delfile — ek file: metadata + code feature (gabungan se engine1/plugins/owner/delfile.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "delfile",
  "command": [
    "delfile",
    "deletefile",
    "hapusfile",
    "removefile"
  ],
  "category": "owner",
  "desc": "delete karein file se server via path (backup automatic pehle deleted)",
  "usage": ".delfile <path>",
  "owner": true,
  "group": false,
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
module.exports = __hm.plugin("owner/delfile", __meta, async function () {
  return require("../../lib/ext/plugins/e1/owner/delfile.js")
})
