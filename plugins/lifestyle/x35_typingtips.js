// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "typingtips",
  command: ["typingtips"],
  category: "lifestyle",
  emoji: "⌨️",
  desc: "Double Your Typing Speed",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("⌨️ *DOUBLE YOUR TYPING SPEED*", ["Home row (ASDF JKL;) par ungliyan rakhein, keyboard mat dekhein", "Rozana 10 min monkeytype.com par practice karein"], '💪 Abdul MD Lifestyle & Biz'))
  }
}
