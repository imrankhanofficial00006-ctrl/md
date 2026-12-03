// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "karahirecipe",
  command: ["karahirecipe"],
  category: "lifestyle",
  emoji: "🍲",
  desc: "Desi Chicken Karahi Recipe",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🍲 *DESI CHICKEN KARAHI RECIPE*", ["Tez aanch par oil + chicken + lehsan fry karein", "Tamatar, namak, kali mirch, hari mirch aur adrak daal kar bhoon lein!"], '💪 Abdul MD Lifestyle & Biz'))
  }
}
