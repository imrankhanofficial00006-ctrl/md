// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "rpgdungeons",
  command: ["rpgdungeons"],
  category: "rpg",
  emoji: "🏰",
  desc: "RPG Dungeons & Rewards",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🏰 *RPG DUNGEONS & REWARDS*", ["Goblin Cavern | Cursed Crypt | Volcano Core | Sky Citadel"], '⚔️ Abdul MD RPG Codex'))
  }
}
