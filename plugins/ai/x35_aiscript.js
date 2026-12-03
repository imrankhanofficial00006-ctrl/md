// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "aiscript",
  command: ["aiscript"],
  category: "ai",
  emoji: "🎬",
  desc: "AI YouTube/TikTok Script Writer",
  usage: "<video topic>",
  run: async (ctx) => {
    return ctx.reply(await P.runAi("🎬 *AI YOUTUBE/TIKTOK SCRIPT WRITER*", "Write a punchy 45-second video script with hook, body, and CTA.", ctx.text, ctx.prefix, ctx.command))
  }
}
