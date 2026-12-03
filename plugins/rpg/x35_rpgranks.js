// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "rpgranks",
  command: ["rpgranks"],
  category: "rpg",
  emoji: "👑",
  desc: "RPG Progression Ranks",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("👑 *RPG PROGRESSION RANKS*", ["Novice -> Apprentice -> Knight -> Warlord -> Grandmaster -> Immortal Legend"], '⚔️ Abdul MD RPG Codex'))
  }
}
