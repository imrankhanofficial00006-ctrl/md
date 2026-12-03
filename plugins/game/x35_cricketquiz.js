// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "cricketquiz",
  command: ["cricketquiz"],
  category: "game",
  emoji: "🏏",
  desc: "Pakistan Cricket Quiz",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🏏 *PAKISTAN CRICKET QUIZ*", ["Sawal: Pakistan ne 1992 World Cup kis captain ke under jeeta?\nJawab: ||Imran Khan||", "Sawal: 2009 T20 World Cup mein Pakistan ke captain kaun thay?\nJawab: ||Younis Khan||"]))
  }
}
