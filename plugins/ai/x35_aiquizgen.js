// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "aiquizgen",
  command: ["aiquizgen"],
  category: "ai",
  emoji: "❓",
  desc: "AI Quiz Questions Generator",
  usage: "<topic>",
  run: async (ctx) => {
    return ctx.reply(await P.runAi("❓ *AI QUIZ QUESTIONS GENERATOR*", "Create 5 multiple-choice quiz questions with answers on the topic.", ctx.text, ctx.prefix, ctx.command))
  }
}
