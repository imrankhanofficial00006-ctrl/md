// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "flirtlines",
  command: ["flirtlines"],
  category: "shayari",
  emoji: "😉",
  desc: "Smooth Roman Urdu Flirt Lines",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("😉 *SMOOTH ROMAN URDU FLIRT LINES*", ["Kya aap ke paas map hai? Main aap ki aankhon mein kho gaya hoon! 😉", "Aap thak nahi jati? Poora din mere khayalon mein chalti rehti hain! ✨"], '✦ Abdul MD Shayari Hub'))
  }
}
