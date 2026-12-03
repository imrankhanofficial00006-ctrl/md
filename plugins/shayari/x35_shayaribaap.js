// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayaribaap",
  command: ["shayaribaap"],
  category: "shayari",
  emoji: "👑",
  desc: "Baap Ki Azmat Shayari",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("👑 *BAAP KI AZMAT SHAYARI*", ["Baap wo darakht hai jo khud dhoop mein jalta hai,\nMagar aulaad ko hamesha chhaon deta hai.", "Jab tak baap ka saya sar par hai,\nDuniya ka koi tufan humein hila nahi sakta."], '✦ Abdul MD Shayari Hub'))
  }
}
