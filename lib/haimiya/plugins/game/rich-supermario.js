// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Game rich: Super Mario Mini (HTML interaktif chat mein WhatsApp)
 * Source game: Hitoshi MD. HTML maujood hai mein lib/richgames/supermario.html
 */
const { makeGame } = require('../../lib/richgames/send.cjs')

module.exports = makeGame({
  id: "supermario",
  title: "Super Mario Mini",
  emoji: "🍄",
  command: ["supermario", "mario"],
  help: ["supermario"]
})
