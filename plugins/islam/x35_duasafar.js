// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "duasafar",
  command: ["duasafar"],
  category: "islam",
  emoji: "✈️",
  desc: "Safar Ki Masnoon Dua",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("✈️ *SAFAR KI MASNOON DUA*", ["Subhanallazi sakh-khara lana haza wa ma kunna lahu muqrineen, wa inna ila rabbina lamunqaliboon.", "Tarjuma: Paak hai wo Zaat jis ne is sawari ko hamare qabu mein kar diya."], '🕌 Abdul MD Islami Hub'))
  }
}
