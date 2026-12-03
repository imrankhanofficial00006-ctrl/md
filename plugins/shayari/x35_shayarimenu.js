// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "shayarimenu",
  command: ["shayarimenu"],
  category: "shayari",
  emoji: "🥀",
  desc: "Tamam 80 Shayari & Quotes commands ki list",
  usage: "",
  run: async (ctx) => {
    const p = ctx.prefix || '.';
    return ctx.reply(P.runGuideCard('🥀 *ABDUL MD — SHAYARI HUB (80 CMDS)*', [
      `*Emotions:* ${p}shayarilove, ${p}shayarisad, ${p}shayariattitude, ${p}shayaribewafa, ${p}shayaridosti, ${p}shayaribreakup, ${p}shayariyaad`,
      `*Legends:* ${p}iqbalpoetry, ${p}ghalibpoetry, ${p}faizpoetry, ${p}jaunpoetry, ${p}parveenpoetry, ${p}farazpoetry, ${p}rumipoetry`,
      `*Cities:* ${p}shayarilahore, ${p}shayarikarachi, ${p}shayariisb, ${p}shayaripeshawar, ${p}shayarimultan, ${p}shayaripunjab`,
      `*Status:* ${p}biolines, ${p}dpcaptions, ${p}wastatus, ${p}motivurdu, ${p}deeplines, ${p}sigmaurdu`,
      `Mazid dekhne ke liye: *${p}menu shayari*`
    ]));
  }
}
