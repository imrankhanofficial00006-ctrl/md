// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "osi7",
  command: ["osi7"],
  category: "study",
  emoji: "📶",
  desc: "OSI 7 Layers Model",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("📶 *OSI 7 LAYERS MODEL*", ["7. Application | 6. Presentation | 5. Session", "4. Transport (TCP/UDP) | 3. Network (IP)", "2. Data Link (MAC) | 1. Physical (Cables/Radio)"], '📚 Abdul MD Study & Code'))
  }
}
