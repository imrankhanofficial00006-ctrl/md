// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayarifaisalabad",
  command: ["shayarifaisalabad"],
  category: "shayari",
  emoji: "😄",
  desc: "Faisalabad Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("😄 *FAISALABAD SHAYARI*", ["Ghanta Ghar aur mazahiya jugtain — Faisalabad jaisa shehar kahin nahi!"], '✦ Abdul MD Shayari Hub'))
  }
}
