// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Game rich: Mortal Kombat (HTML interaktif chat mein WhatsApp)
 * Source game: Hitoshi MD. HTML maujood hai mein lib/richgames/mortalkombat.html
 */
const { makeGame } = require('../../lib/richgames/send.cjs')

module.exports = makeGame({
  id: "mortalkombat",
  title: "Mortal Kombat",
  emoji: "🥊",
  command: ["mortalkombat", "mortal", "mk"],
  help: ["mortalkombat"]
})
