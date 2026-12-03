// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "rpgarmor",
  command: ["rpgarmor"],
  category: "rpg",
  emoji: "🛡️",
  desc: "RPG Armor Sets",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🛡️ *RPG ARMOR SETS*", ["Leather -> Chainmail -> Knight Plate -> Phoenix Guard -> Celestial Aegis"], '⚔️ Abdul MD RPG Codex'))
  }
}
