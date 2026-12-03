// cr: Abdul MD
// talash/carimusik — ek file: metadata + code feature (gabungan se engine7/plugins/talash/carimusik.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "searchmusik",
  "command": [
    "carimusik",
    "searchmusik",
    "musiksearch"
  ],
  "category": "search",
  "desc": "search karein Music se berbagai Source",
  "usage": ".searchmusik",
  "owner": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/carimusik", __meta, async function () {
  return require("../../lib/ext/plugins/e7/search/carimusik.js")
})
