// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "rpgtips",
  command: ["rpgtips"],
  category: "rpg",
  emoji: "💡",
  desc: "Pro RPG Leveling Tips",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("💡 *PRO RPG LEVELING TIPS*", ["Hamesha bank mein gold deposit karein taake .rob se bach sakein!", "Daily streak mat torein aur clan join karein extra bonuses ke liye."], '⚔️ Abdul MD RPG Codex'))
  }
}
