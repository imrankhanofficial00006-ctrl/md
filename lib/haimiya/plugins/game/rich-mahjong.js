// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Game rich: Kyoko Mahjong (HTML interaktif chat mein WhatsApp)
 * Source game: Hitoshi MD. HTML maujood hai mein lib/richgames/mahjong.html
 */
const { makeGame } = require('../../lib/richgames/send.cjs')

module.exports = makeGame({
  id: "mahjong",
  title: "Kyoko Mahjong",
  emoji: "🀄",
  command: ["mahjong", "mjong", "mj", "kyoko"],
  help: ["mahjong"]
})
