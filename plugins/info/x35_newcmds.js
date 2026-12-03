// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "newcmds",
  command: ["newcmds"],
  category: "info",
  emoji: "✨",
  desc: "Latest 3,500+ Expansion Commands",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("✨ *LATEST 3,500+ EXPANSION COMMANDS*", ["🥀 Shayari Hub: .shayarimenu (80 cmds)", "📚 Study & Code: .studymenu (80 cmds)", "💪 Lifestyle & Biz: .lifestylemenu (70 cmds)"], 'ℹ️ Abdul MD Info'))
  }
}
