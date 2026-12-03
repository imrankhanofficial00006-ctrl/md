// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "physicslaws",
  command: ["physicslaws"],
  category: "study",
  emoji: "🍎",
  desc: "Newton & Core Physics Laws",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🍎 *NEWTON & CORE PHYSICS LAWS*", ["1st Law: Inertia | 2nd Law: F = ma | 3rd Law: Action = Reaction", "Ohm: V = IR | Gravity: F = Gm₁m₂/r² | Energy: E = mc²"], '📚 Abdul MD Study & Code'))
  }
}
