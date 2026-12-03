// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "superpower",
  command: ["superpower"],
  category: "fun",
  emoji: "🦸",
  desc: "Random Superpower Generator",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🦸 *RANDOM SUPERPOWER GENERATOR*", ["⚡ Time Freeze (10 seconds)", "🦅 Super Flight", "🧠 Mind Reading", "👻 Invisibility", "🌀 Instant Teleportation"]))
  }
}
