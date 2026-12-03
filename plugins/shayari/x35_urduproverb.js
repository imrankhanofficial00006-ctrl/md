// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "urduproverb",
  command: ["urduproverb"],
  category: "shayari",
  emoji: "📚",
  desc: "Urdu Kahawatein & Muhavray",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("📚 *URDU KAHAWATEIN & MUHAVRAY*", ["Jitni chadar ho utne hi paon phailao — Apne wasail ke andar reh kar kharch karein.", "Der aaye durust aaye — Bhale der ho jaye magar kaam theek hona chahiye.", "Naach na jaane aangan tedha — Apni kami chhupane ke liye bahane banana."], '✦ Abdul MD Shayari Hub'))
  }
}
