// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "studymenu",
  command: ["studymenu"],
  category: "study",
  emoji: "📚",
  desc: "Tamam 80 Study & Coding commands ki list",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("📚 *TAMAM 80 STUDY & CODING COMMANDS KI LIST*", ["*Calculators:* .ohmcalc .speedcalc .quadratic .pythagoras .gpacalc .unitlen .hex2dec", "*Coding:* .jsguide .pyguide .sqlguide .gitguide .dockercheat .reactcheat .bigocheat", "*Science:* .periodictable .mathformulas .physicslaws .engtenses", "Full list: *.menu study*"], '📚 Abdul MD Study & Code'))
  }
}
