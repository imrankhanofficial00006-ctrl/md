// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "tonguetwister",
  command: ["tonguetwister"],
  category: "fun",
  emoji: "👅",
  desc: "Urdu & English Tongue Twisters",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("👅 *URDU & ENGLISH TONGUE TWISTERS*", ["Kacha papad, pakka papad! (5 dafa tez bolein!)", "Chandu ke chacha ne chandu ki chachi ko chandni raat mein chandi ke chammach se chatni chatayi!"]))
  }
}
