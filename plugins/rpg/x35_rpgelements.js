// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "rpgelements",
  command: ["rpgelements"],
  category: "rpg",
  emoji: "🔥",
  desc: "RPG Element Advantage Chart",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🔥 *RPG ELEMENT ADVANTAGE CHART*", ["Fire > Ice > Wind > Earth > Lightning > Water > Fire | Light <-> Dark"], '⚔️ Abdul MD RPG Codex'))
  }
}
