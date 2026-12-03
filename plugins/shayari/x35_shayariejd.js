// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayariejd",
  command: ["shayariejd"],
  category: "shayari",
  emoji: "🌙",
  desc: "Eid Mubarak Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🌙 *EID MUBARAK SHAYARI*", ["Chaand raat ki roshni aur Eid ki khushiyan aap ke daaman ko hamesha bhara rakhein. Eid Mubarak!"], '✦ Abdul MD Shayari Hub'))
  }
}
