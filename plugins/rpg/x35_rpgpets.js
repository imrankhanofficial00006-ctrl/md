// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "rpgpets",
  command: ["rpgpets"],
  category: "rpg",
  emoji: "🐾",
  desc: "RPG Companion Pets",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🐾 *RPG COMPANION PETS*", ["Fire Fox (+ATK) | Healing Fairy (+HP Regen) | Stone Golem (+DEF) | Lucky Cat (+Gold)"], '⚔️ Abdul MD RPG Codex'))
  }
}
