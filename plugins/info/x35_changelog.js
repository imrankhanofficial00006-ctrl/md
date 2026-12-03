// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')
const config = require('../../config.js')

module.exports = {
  name: "changelog",
  command: ["changelog"],
  category: "info",
  emoji: "📝",
  desc: "Abdul MD Version Changelog",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("📝 *ABDUL MD VERSION CHANGELOG*", ["v64: Clean Bot Footer (✦ Powered by Abdul MD ✨ + Custom Owner Footer), Fixed Channel React (.rch/.reactch), Full Bugfix Pass", "v35: .vv & .autoview private upload to (You) personal chat", `v34: Strict Owner Lock (+${config.OWNER_NUMBER}), Referral Premium Gate & Owner Web Menu`], 'ℹ️ Abdul MD Info'))
  }
}
