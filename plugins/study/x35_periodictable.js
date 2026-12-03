// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "periodictable",
  command: ["periodictable"],
  category: "study",
  emoji: "⚛️",
  desc: "Top 20 Periodic Table Elements",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("⚛️ *TOP 20 PERIODIC TABLE ELEMENTS*", ["1:H 2:He 3:Li 4:Be 5:B 6:C 7:N 8:O 9:F 10:Ne", "11:Na 12:Mg 13:Al 14:Si 15:P 16:S 17:Cl 18:Ar 19:K 20:Ca"], '📚 Abdul MD Study & Code'))
  }
}
