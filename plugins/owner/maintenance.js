// cr: Abdul MD
// owner/maintenance — ek file: metadata + code feature (gabungan se engine1/plugins/owner/maintenance.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "maintenance",
  "command": [
    "maintenance",
    "matiin",
    "nyalain",
    "setmaintenance",
    "cekstatus"
  ],
  "category": "owner",
  "desc": "Mode maintenance — bot sirf respon owner, user doosra sakta Message custom",
  "usage": ".maintenance on/off [Message] | .cekstatus",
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
module.exports = __hm.plugin("owner/maintenance", __meta, async function () {
  return require("../../lib/ext/plugins/e1/owner/maintenance.js")
})
