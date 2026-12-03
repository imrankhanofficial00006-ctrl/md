// cr: Abdul MD
// sticker/tostickerpack — ek file: metadata + code feature (gabungan se engine1/plugins/sticker/tostickerpack.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "tostickerpack",
  "command": [
    "tostickerpack",
    "tospack",
    "spack",
    "tsp"
  ],
  "category": "sticker",
  "desc": "change karein album Photo jo mein-reply toh sticker pack WhatsApp",
  "usage": ".tostickerpack <nama pack> (reply message par album Photo)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 3,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/sticker").split('\\').join('/')
module.exports = __hm.plugin("sticker/tostickerpack", __meta, async function () {
  return require("../../lib/ext/plugins/e1/sticker/tostickerpack.js")
})
