// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "nextjsguide",
  command: ["nextjsguide"],
  category: "study",
  emoji: "▲",
  desc: "Next.js App Router Quick Guide",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("▲ *NEXT.JS APP ROUTER QUICK GUIDE*", ["app/page.js (route), layout.js, loading.js, error.js", "Server Components by default; 'use client' for hooks/events", "API Routes: app/api/hello/route.js (GET/POST)"], '📚 Abdul MD Study & Code'))
  }
}
