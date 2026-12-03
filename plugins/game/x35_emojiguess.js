// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "emojiguess",
  command: ["emojiguess"],
  category: "game",
  emoji: "😎",
  desc: "Guess the Movie/Word from Emojis",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("😎 *GUESS THE MOVIE/WORD FROM EMOJIS*", ["🦁👑 → ||The Lion King||", "🕷️🧑 → ||Spider-Man||", "🚢🧊💔 → ||Titanic||"]))
  }
}
