// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "bigocheat",
  command: ["bigocheat"],
  category: "study",
  emoji: "⏱️",
  desc: "Big-O Time Complexity Guide",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("⏱️ *BIG-O TIME COMPLEXITY GUIDE*", ["O(1): Hash lookup, array index", "O(log n): Binary search | O(n): Linear scan", "O(n log n): Merge/QuickSort | O(n²): Nested loops"], '📚 Abdul MD Study & Code'))
  }
}
