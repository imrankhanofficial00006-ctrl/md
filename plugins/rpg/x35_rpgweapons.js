// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "rpgweapons",
  command: ["rpgweapons"],
  category: "rpg",
  emoji: "🗡️",
  desc: "RPG Weapon Tiers",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🗡️ *RPG WEAPON TIERS*", ["Common Iron -> Rare Steel -> Epic Mythril -> Legendary Dragonblade -> Mythic Void Edge"], '⚔️ Abdul MD RPG Codex'))
  }
}
