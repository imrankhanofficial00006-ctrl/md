// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "paranoiaq",
  command: ["paranoiaq"],
  category: "fun",
  emoji: "👀",
  desc: "Group Paranoia Question",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("👀 *GROUP PARANOIA QUESTION*", ["Group mein sab se zyada drama kaun karta hai?", "Group mein sab se pehle ameer kaun banega?"]))
  }
}
