// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayariraat",
  command: ["shayariraat"],
  category: "shayari",
  emoji: "🌙",
  desc: "Raat & Tanhai Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🌙 *RAAT & TANHAI SHAYARI*", ["Raat ki khamoshi mein sab se zyada shor,\nUn yaadon ka hota hai jo sone nahi detin.", "Chaand bhi gawah hai meri neendon ka,\nHum ne kitni raatein sirf sochte guzari hain."], '✦ Abdul MD Shayari Hub'))
  }
}
