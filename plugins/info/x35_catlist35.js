// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "catlist35",
  command: ["catlist35"],
  category: "info",
  emoji: "📂",
  desc: "All Bot Categories Directory",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("📂 *ALL BOT CATEGORIES DIRECTORY*", ["New Categories: 🥀 shayari | 📚 study | 💪 lifestyle", "Core: ai, downloader, tools, fun, game, rpg, islam, sticker, image, maker, anime, group, premium, owner"], 'ℹ️ Abdul MD Info'))
  }
}
