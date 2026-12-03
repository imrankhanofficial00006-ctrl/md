// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "warispoetry",
  command: ["warispoetry"],
  category: "shayari",
  emoji: "🌾",
  desc: "Waris Shah Punjabi Poetry",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🌾 *WARIS SHAH PUNJABI POETRY*", ["Awwal hamd Khuda da wird kije, ishq kita su jag da mool miyan."], '✦ Abdul MD Shayari Hub'))
  }
}
