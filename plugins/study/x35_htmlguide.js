// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "htmlguide",
  command: ["htmlguide"],
  category: "study",
  emoji: "🌐",
  desc: "HTML5 Semantic Tags Guide",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🌐 *HTML5 SEMANTIC TAGS GUIDE*", ["<header>, <nav>, <main>, <section>, <article>, <footer>", "Forms: <form>, <input type='email' required>, <button>", "SEO: <meta name='viewport'>, <title>, alt on <img>"], '📚 Abdul MD Study & Code'))
  }
}
