// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "affirmationur",
  command: ["affirmationur"],
  category: "fun",
  emoji: "✨",
  desc: "Daily Positive Affirmation",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("✨ *DAILY POSITIVE AFFIRMATION*", ["Main qabil hoon, main mazboot hoon, aur aaj mera din behtareen guzrega!"]))
  }
}
