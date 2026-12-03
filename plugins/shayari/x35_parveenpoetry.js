// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "parveenpoetry",
  command: ["parveenpoetry"],
  category: "shayari",
  emoji: "🌸",
  desc: "Parveen Shakir Poetry",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🌸 *PARVEEN SHAKIR POETRY*", ["Wo to khushboo hai hawaon mein bikhar jayega,\nMasla phool ka hai phool kidhar jayega.", "Kuch to hawa bhi sard thi kuch tha tera khayal bhi,\nDil ko khushi ke sath sath hota raha malal bhi."], '✦ Abdul MD Shayari Hub'))
  }
}
