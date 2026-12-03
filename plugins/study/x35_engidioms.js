// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "engidioms",
  command: ["engidioms"],
  category: "study",
  emoji: "💬",
  desc: "Useful English Idioms",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("💬 *USEFUL ENGLISH IDIOMS*", ["Break a leg = Good luck | Piece of cake = Very easy", "Hit the nail on the head = Exactly right | Once in a blue moon = Rarely"], '📚 Abdul MD Study & Code'))
  }
}
