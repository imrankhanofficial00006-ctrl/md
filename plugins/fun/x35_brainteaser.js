// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "brainteaser",
  command: ["brainteaser"],
  category: "fun",
  emoji: "🧠",
  desc: "Quick Brain Teaser",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🧠 *QUICK BRAIN TEASER*", ["Ek kamre mein 3 bulbs hain aur bahar 3 switches. Ek baar andar ja kar kaise pata lagayenge? (Switch 1 ko 5 min ON kar ke OFF karein -> garam bulb!)"]))
  }
}
