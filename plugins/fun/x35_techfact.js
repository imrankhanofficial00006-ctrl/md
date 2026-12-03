// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "techfact",
  command: ["techfact"],
  category: "fun",
  emoji: "💻",
  desc: "Cool Tech Fact",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("💻 *COOL TECH FACT*", ["Pehla computer mouse 1964 mein lakri (wood) se banaya gaya tha!", "Har roz duniya mein 100 billion se zyada WhatsApp messages bheje jate hain!"]))
  }
}
