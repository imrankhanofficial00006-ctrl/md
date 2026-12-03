// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "tsguide",
  command: ["tsguide"],
  category: "study",
  emoji: "🔷",
  desc: "TypeScript Basics Cheat Sheet",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🔷 *TYPESCRIPT BASICS CHEAT SHEET*", ["type User = { id: number; name: string; active?: boolean }", "Generics: function id<T>(x: T): T { return x }", "Unions: 'ok' | 'error' | Narrowing with typeof/in"], '📚 Abdul MD Study & Code'))
  }
}
