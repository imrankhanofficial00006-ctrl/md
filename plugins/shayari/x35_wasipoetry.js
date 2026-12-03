// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "wasipoetry",
  command: ["wasipoetry"],
  category: "shayari",
  emoji: "💫",
  desc: "Wasi Shah Poetry",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("💫 *WASI SHAH POETRY*", ["Kaash barish ki tarah tum bhi baras jao mujh par,\nBheeg kar teri mohabbat mein sanwar jaun main."], '✦ Abdul MD Shayari Hub'))
  }
}
