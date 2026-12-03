// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "hotseatq",
  command: ["hotseatq"],
  category: "fun",
  emoji: "🔥",
  desc: "Hot Seat Rapid Question",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🔥 *HOT SEAT RAPID QUESTION*", ["Apni life ka sab se embarrassing moment 1 line mein batayein!", "Aakhri baar aap ne kis baat par dil khol kar hansa tha?"]))
  }
}
