// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayarizindagi",
  command: ["shayarizindagi"],
  category: "shayari",
  emoji: "🌿",
  desc: "Zindagi Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🌿 *ZINDAGI SHAYARI*", ["Zindagi ek kitaab hai, har din ek naya safha,\nKuch log sabak de jate hain, kuch yaadein.", "Waqt sab kuch sikha deta hai,\nKaun apna hai aur kaun sirf dikhawa.", "Gir kar uthna hi zindagi ka asli hunar hai."], '✦ Abdul MD Shayari Hub'))
  }
}
