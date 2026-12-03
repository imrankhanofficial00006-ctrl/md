// cr: Abdul MD
// owner/ganticode — ek file: metadata + code feature (gabungan se engine1/plugins/owner/ganticode.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "ganticode",
  "command": [
    "ganticode",
    "replaceplugin",
    "updateplugin",
    "gantiplugin",
    "gc"
  ],
  "category": "owner",
  "desc": "change karein code plugin jo pehle se maujood hai",
  "usage": ".ganticode [namafile] [folder]",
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
module.exports = __hm.plugin("owner/ganticode", __meta, async function () {
  return require("../../lib/ext/plugins/e1/owner/ganticode.js")
})
