// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "linuxguide",
  command: ["linuxguide"],
  category: "study",
  emoji: "🐧",
  desc: "Linux Terminal Commands",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🐧 *LINUX TERMINAL COMMANDS*", ["ls -la, cd, pwd, mkdir -p, cp -r, mv, rm -rf", "grep -rn 'text' . | find . -name '*.js'", "chmod +x file, ps aux, kill -9 PID, df -h, free -m"], '📚 Abdul MD Study & Code'))
  }
}
