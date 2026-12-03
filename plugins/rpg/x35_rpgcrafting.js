// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "rpgcrafting",
  command: ["rpgcrafting"],
  category: "rpg",
  emoji: "⚒️",
  desc: "RPG Blacksmith Crafting Tips",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("⚒️ *RPG BLACKSMITH CRAFTING TIPS*", ["Ore + Wood + Gems jama kar ke higher-tier gear craft aur enchant karein!"], '⚔️ Abdul MD RPG Codex'))
  }
}
