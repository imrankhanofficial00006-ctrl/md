// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "duawake",
  command: ["duawake"],
  category: "islam",
  emoji: "🌅",
  desc: "Neend Se Jaagne Ki Dua",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🌅 *NEEND SE JAAGNE KI DUA*", ["Alhamdulillahillazi ahyana ba'da ma amatana wa ilaihin-nushoor.", "Tarjuma: Tamam tareefein Allah ke liye hain jis ne humein maut (neend) ke baad zinda kiya."], '🕌 Abdul MD Islami Hub'))
  }
}
