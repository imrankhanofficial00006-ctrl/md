// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "duaexam",
  command: ["duaexam"],
  category: "islam",
  emoji: "📚",
  desc: "Ilm Aur Imtihan Ki Dua",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("📚 *ILM AUR IMTIHAN KI DUA*", ["Rabbi zidni 'ilma. | Rabbi ishrah li sadri wa yassir li amri.", "Tarjuma: Aye mere Rab mere ilm mein izafa farma aur mera kaam aasan kar de."], '🕌 Abdul MD Islami Hub'))
  }
}
