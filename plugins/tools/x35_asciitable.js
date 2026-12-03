// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "asciitable",
  command: ["asciitable"],
  category: "tools",
  emoji: "💻",
  desc: "Useful ASCII Codes Reference",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("💻 *USEFUL ASCII CODES REFERENCE*", ["0–9: 48–57 | A–Z: 65–90 | a–z: 97–122", "Space: 32 | Enter (LF): 10 | Tab: 9"]))
  }
}
