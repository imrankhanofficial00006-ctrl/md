// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "neverhavei",
  command: ["neverhavei"],
  category: "fun",
  emoji: "🙈",
  desc: "Never Have I Ever Game",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🙈 *NEVER HAVE I EVER GAME*", ["Never have I ever raat ko 3 baje chhup kar khana khaya ho!", "Never have I ever ghalti se galat chat mein message bhej diya ho!"]))
  }
}
