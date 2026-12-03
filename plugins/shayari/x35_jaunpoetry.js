// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "jaunpoetry",
  command: ["jaunpoetry"],
  category: "shayari",
  emoji: "🥀",
  desc: "Jaun Elia Poetry",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🥀 *JAUN ELIA POETRY*", ["Bohat nazdeek aati ja rahi ho,\nBichharne ka irada kar liya kya?", "Main bhi bohat ajeeb hoon, itna ajeeb hoon ke bas,\nKhud ko tabah kar liya aur malaal bhi nahi.", "Ilaj ye hai ke majboor kar diya jaun,\nWagarna yun to kisi ki nahi suni maine."], '✦ Abdul MD Shayari Hub'))
  }
}
