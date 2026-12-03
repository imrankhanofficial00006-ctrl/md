// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "phpguide",
  command: ["phpguide"],
  category: "study",
  emoji: "🐘",
  desc: "PHP 8 Quick Reference",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🐘 *PHP 8 QUICK REFERENCE*", ["$var, arrays ['a' => 1], nullsafe $u?->name", "PDO prepared statements prevent SQL injection", "composer require pkg | php -S localhost:8000"], '📚 Abdul MD Study & Code'))
  }
}
