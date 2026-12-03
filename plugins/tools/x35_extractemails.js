// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "extractemails",
  command: ["extractemails"],
  category: "tools",
  emoji: "📧",
  desc: "Text mein se tamam emails nikalein",
  usage: "<text>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("extractemails", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}
