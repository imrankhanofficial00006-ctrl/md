// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "privacybot",
  command: ["privacybot"],
  category: "info",
  emoji: "🔒",
  desc: "Bot Privacy Policy",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🔒 *BOT PRIVACY POLICY*", ["Aap ke messages aur media kisi 3rd party ko share nahi kiye jate.", "View-Once cache sirf temporary memory mein rehta hai aur auto-clear ho jata hai."], 'ℹ️ Abdul MD Info'))
  }
}
