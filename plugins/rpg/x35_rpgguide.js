// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "rpgguide",
  command: ["rpgguide"],
  category: "rpg",
  emoji: "⚔️",
  desc: "Abdul MD RPG Starter Guide",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("⚔️ *ABDUL MD RPG STARTER GUIDE*", ["Start with .work, .daily, .hunt, .mine, .fish", "Shop se weapons & potions khareedein (.rpg-shop), phir .bossfight khelein!"], '⚔️ Abdul MD RPG Codex'))
  }
}
