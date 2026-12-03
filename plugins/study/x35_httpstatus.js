// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "httpstatus",
  command: ["httpstatus"],
  category: "study",
  emoji: "📡",
  desc: "HTTP Status Codes Summary",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("📡 *HTTP STATUS CODES SUMMARY*", ["200 OK | 201 Created | 204 No Content", "301 Moved | 400 Bad Request | 401 Unauth | 403 Forbidden | 404 Not Found", "429 Rate Limit | 500 Server Error | 502 Bad Gateway | 503 Unavailable"], '📚 Abdul MD Study & Code'))
  }
}
