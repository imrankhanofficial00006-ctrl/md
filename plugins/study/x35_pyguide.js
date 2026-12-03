// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "pyguide",
  command: ["pyguide"],
  category: "study",
  emoji: "🐍",
  desc: "Python Quick Cheat Sheet",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🐍 *PYTHON QUICK CHEAT SHEET*", ["List comp: [x*2 for x in nums if x>0]", "Dict: d.get(k, default), f-strings: f'{x}'", "Venv: python -m venv .venv && pip install -r req.txt"], '📚 Abdul MD Study & Code'))
  }
}
