// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "spacefact",
  command: ["spacefact"],
  category: "fun",
  emoji: "🚀",
  desc: "Amazing Space Fact",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🚀 *AMAZING SPACE FACT*", ["Venus par ek din uske ek saal se lamba hota hai!", "Neutron star ka ek chamach zameen par arbon ton wazan rakhta hai!"]))
  }
}
