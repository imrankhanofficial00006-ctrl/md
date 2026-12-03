// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "pickupline",
  command: ["pickupline"],
  category: "fun",
  emoji: "😉",
  desc: "Smooth Pickup Lines",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("😉 *SMOOTH PICKUP LINES*", ["Kya aap Wi-Fi hain? Kyunke mujhe strong connection feel ho raha hai! 😉", "Kya aap Google hain? Kyunke jo main dhoond raha tha sab aap mein hai! ✨"]))
  }
}
