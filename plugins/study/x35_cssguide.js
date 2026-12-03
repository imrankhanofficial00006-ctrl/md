// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "cssguide",
  command: ["cssguide"],
  category: "study",
  emoji: "🎨",
  desc: "CSS Flexbox & Grid Cheat Sheet",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🎨 *CSS FLEXBOX & GRID CHEAT SHEET*", ["Flex center: display:flex; justify-content:center; align-items:center;", "Grid: display:grid; grid-template-columns:repeat(3,1fr); gap:12px;", "Responsive: @media (max-width: 768px) { ... }"], '📚 Abdul MD Study & Code'))
  }
}
