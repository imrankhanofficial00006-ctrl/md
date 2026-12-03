// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "motivurdu",
  command: ["motivurdu"],
  category: "shayari",
  emoji: "🚀",
  desc: "Roman Urdu Motivation",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🚀 *ROMAN URDU MOTIVATION*", ["Mushkilein isliye nahi aatin ke aap haar jayein, balke isliye aatin hain ke aap mazboot ban sakein!", "Jo log aaj aap par hans rahe hain, kal wahi aap ki kahani sunayenge."], '✦ Abdul MD Shayari Hub'))
  }
}
