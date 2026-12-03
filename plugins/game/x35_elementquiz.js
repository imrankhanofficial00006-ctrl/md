// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "elementquiz",
  command: ["elementquiz"],
  category: "game",
  emoji: "⚛️",
  desc: "Chemistry Element Symbol Quiz",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("⚛️ *CHEMISTRY ELEMENT SYMBOL QUIZ*", ["Gold ka symbol? → ||Au||", "Silver ka symbol? → ||Ag||", "Iron ka symbol? → ||Fe||"]))
  }
}
