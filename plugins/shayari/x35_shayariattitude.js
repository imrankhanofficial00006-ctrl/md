// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayariattitude",
  command: ["shayariattitude"],
  category: "shayari",
  emoji: "🔥",
  desc: "Royal Attitude Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🔥 *ROYAL ATTITUDE SHAYARI*", ["Hamara andaaz hi kuch aisa hai,\nLog jalte bhi hain aur copy bhi karte hain.", "Hum wo nahi jo bheed mein kho jayein,\nHum jahan khare hon line wahin se shuru hoti hai.", "Izzat doge to izzat paoge,\nAakad dikhaoge to apni auqat yaad aa jayegi."], '✦ Abdul MD Shayari Hub'))
  }
}
