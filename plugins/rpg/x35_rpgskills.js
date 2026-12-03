// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "rpgskills",
  command: ["rpgskills"],
  category: "rpg",
  emoji: "✨",
  desc: "RPG Special Combat Skills",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("✨ *RPG SPECIAL COMBAT SKILLS*", ["Power Slash | Fireball | Shadow Step | Divine Heal | Meteor Storm"], '⚔️ Abdul MD RPG Codex'))
  }
}
