// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "rpgbosses",
  command: ["rpgbosses"],
  category: "rpg",
  emoji: "🐉",
  desc: "RPG Raid Bosses List",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🐉 *RPG RAID BOSSES LIST*", ["Crimson Dragon | Abyssal Titan | Frost Monarch | Void Emperor"], '⚔️ Abdul MD RPG Codex'))
  }
}
