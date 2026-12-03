// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "rpgmonsters",
  command: ["rpgmonsters"],
  category: "rpg",
  emoji: "👹",
  desc: "RPG Monster Bestiary",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("👹 *RPG MONSTER BESTIARY*", ["Goblin (Lv1) | Dire Wolf (Lv5) | Orc Brute (Lv12) | Shadow Wyvern (Lv25)"], '⚔️ Abdul MD RPG Codex'))
  }
}
