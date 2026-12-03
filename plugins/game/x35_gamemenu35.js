// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "gamemenu35",
  command: ["gamemenu35"],
  category: "game",
  emoji: "🎮",
  desc: "New Mini-Games & Quiz Menu",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🎮 *NEW MINI-GAMES & QUIZ MENU*", ["*Arcade:* .slotspin .dicewar .luckywheel .scratchcard .treasurebox .mysterydoor .mathrush .wordscramble\n*Quizzes:* .triviaquiz .cricketquiz .islamquiz .pkquiz .codingquiz .emojiguess .flagquiz"]))
  }
}
