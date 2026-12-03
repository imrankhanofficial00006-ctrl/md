// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "rpgpotions",
  command: ["rpgpotions"],
  category: "rpg",
  emoji: "🧪",
  desc: "RPG Potions Guide",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🧪 *RPG POTIONS GUIDE*", ["HP Potion (+50% HP) | Mana Elixir | Rage Brew (+25% ATK) | Shield Tonic"], '⚔️ Abdul MD RPG Codex'))
  }
}
