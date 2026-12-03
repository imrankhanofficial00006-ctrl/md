// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "duaanxiety",
  command: ["duaanxiety"],
  category: "islam",
  emoji: "🕊️",
  desc: "Pareshani Aur Gham Door Karne Ki Dua",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🕊️ *PARESHANI AUR GHAM DOOR KARNE KI DUA*", ["La ilaha illa anta subhanaka inni kuntu minaz-zalimeen.", "Hasbunallahu wa ni'mal wakeel."], '🕌 Abdul MD Islami Hub'))
  }
}
