// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayariwedding",
  command: ["shayariwedding"],
  category: "shayari",
  emoji: "💍",
  desc: "Shaadi Mubarak Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("💍 *SHAADI MUBARAK SHAYARI*", ["Nayi zindagi ke haseen safar par dil se mubarakbad! Allah dono ko hamesha khush rakhe."], '✦ Abdul MD Shayari Hub'))
  }
}
