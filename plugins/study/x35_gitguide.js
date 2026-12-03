// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "gitguide",
  command: ["gitguide"],
  category: "study",
  emoji: "🌿",
  desc: "Git Essential Commands",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🌿 *GIT ESSENTIAL COMMANDS*", ["git init | git clone <url> | git status", "git add . && git commit -m 'msg' && git push", "git checkout -b feat | git pull --rebase | git log --oneline"], '📚 Abdul MD Study & Code'))
  }
}
