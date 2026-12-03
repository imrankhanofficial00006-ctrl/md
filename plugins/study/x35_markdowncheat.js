// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "markdowncheat",
  command: ["markdowncheat"],
  category: "study",
  emoji: "✍️",
  desc: "Markdown Formatting Guide",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("✍️ *MARKDOWN FORMATTING GUIDE*", ["# H1, ## H2 | **bold**, *italic*, ~~strike~~", "`inline code` | ```js code block ```", "[Link](url) | ![Img](url) | > Quote | - Bullet"], '📚 Abdul MD Study & Code'))
  }
}
