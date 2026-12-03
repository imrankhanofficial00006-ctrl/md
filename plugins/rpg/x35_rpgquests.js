// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "rpgquests",
  command: ["rpgquests"],
  category: "rpg",
  emoji: "📜",
  desc: "RPG Daily Quests Checklist",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("📜 *RPG DAILY QUESTS CHECKLIST*", ["1. Hunt 5 monsters | 2. Mine 10 ores | 3. Claim daily reward | 4. Trade in market"], '⚔️ Abdul MD RPG Codex'))
  }
}
