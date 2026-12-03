// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "lifestylemenu",
  command: ["lifestylemenu"],
  category: "lifestyle",
  emoji: "💪",
  desc: "Tamam 70 Lifestyle & Biz commands",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("💪 *TAMAM 70 LIFESTYLE & BIZ COMMANDS*", ["*Health:* .bmrcalc .waterintake .idealweight .macrosplit .sleepcycle .homeworkout .dietplan", "*Business:* .loanemi .profitmargin .roicalc .zakathisab .freelancetips .fiverrgig", "*Pakistan:* .pkcities .pkdialcodes .pktravel .chairecipe .biryanirecipe", "Full list: *.menu lifestyle*"], '💪 Abdul MD Lifestyle & Biz'))
  }
}
