// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "rpgclasses",
  command: ["rpgclasses"],
  category: "rpg",
  emoji: "🛡️",
  desc: "RPG Hero Classes Overview",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🛡️ *RPG HERO CLASSES OVERVIEW*", ["⚔️ Warrior (High HP/DEF) | 🧙 Mage (High Magic Burst)", "🏹 Archer (Crit/Speed) | 🗡️ Assassin (Stealth & Dodge)"], '⚔️ Abdul MD RPG Codex'))
  }
}
