// cr: Abdul MD
// owner/savebotch — ek file: metadata + code feature (gabungan se engine1/plugins/owner/savebotch.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "savebotch",
  "command": [
    "savebotch",
    "sbc",
    "wlchannel",
    "channelwl"
  ],
  "category": "owner",
  "desc": "Register karein Channel (channel) khaas taake bot use ho sakta hai mein situ agarche mode onlygc Active, plus Option owner-only per Channel",
  "usage": ".savebotch <add/del/list/ownerOnly> [jid/link Channel] [on/off]",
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
module.exports = __hm.plugin("owner/savebotch", __meta, async function () {
  return require("../../lib/ext/plugins/e1/owner/savebotch.js")
})
