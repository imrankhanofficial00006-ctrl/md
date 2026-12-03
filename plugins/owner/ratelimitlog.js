// cr: Abdul MD
// owner/ratelimitlog — ek file: metadata + code feature (gabungan se engine1/plugins/owner/ratelimitlog.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "ratelimitlog",
  "command": [
    "ratelimitlog",
    "ratelimit",
    "rll",
    "spamlog"
  ],
  "category": "owner",
  "desc": "Monitor user jo spam command taur par global, ke sath auto-warning & auto-mute temporary",
  "usage": ".ratelimitlog [list|reset <user>|unmute <user>|set <maxCmd> <windowSec> <muteSec>]",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/ratelimitlog", __meta, async function () {
  return require("../../lib/ext/plugins/e1/owner/ratelimitlog.js")
})
