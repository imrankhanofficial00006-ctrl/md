// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "oopguide",
  command: ["oopguide"],
  category: "study",
  emoji: "🧱",
  desc: "4 Pillars of OOP Explained",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🧱 *4 PILLARS OF OOP EXPLAINED*", ["1. Encapsulation: Data hiding via private fields/methods", "2. Inheritance: Reuse code via extends/subclass", "3. Polymorphism: Same interface, different behavior", "4. Abstraction: Hide complexity, expose essentials"], '📚 Abdul MD Study & Code'))
  }
}
