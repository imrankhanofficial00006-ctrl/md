// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "sqlguide",
  command: ["sqlguide"],
  category: "study",
  emoji: "🗄️",
  desc: "SQL Queries Cheat Sheet",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🗄️ *SQL QUERIES CHEAT SHEET*", ["SELECT col FROM tbl WHERE cond ORDER BY col DESC LIMIT 10;", "JOIN: INNER JOIN, LEFT JOIN ON a.id = b.a_id", "AGG: COUNT(*), SUM(), AVG(), GROUP BY, HAVING"], '📚 Abdul MD Study & Code'))
  }
}
