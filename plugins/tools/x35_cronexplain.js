// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "cronexplain",
  command: ["cronexplain"],
  category: "tools",
  emoji: "⏰",
  desc: "Cron Expression Quick Guide",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("⏰ *CRON EXPRESSION QUICK GUIDE*", ["Format: * * * * *  (Min Hour Day Month Weekday)", "*/5 * * * * = Every 5 min | 0 9 * * * = Daily 9 AM", "0 0 * * 0 = Every Sunday Midnight"]))
  }
}
