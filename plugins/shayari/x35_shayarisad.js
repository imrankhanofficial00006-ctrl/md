// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayarisad",
  command: ["shayarisad"],
  category: "shayari",
  emoji: "💔",
  desc: "Roman Urdu Sad Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("💔 *ROMAN URDU SAD SHAYARI*", ["Khamoshiyan bol deti hain jinki baatein nahi hoti,\nIshq unka bhi hota hai jinki mulaqatein nahi hoti.", "Toot kar chahna aur phir toot jana,\nBaat chhoti hai magar jaan nikal jati hai.", "Ab shikayat bhi kis se karein hum,\nDard dene wale bhi to apne hi nikle."], '✦ Abdul MD Shayari Hub'))
  }
}
