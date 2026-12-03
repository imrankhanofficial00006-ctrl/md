// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Game rich: Sonic Speedy Dash (HTML interaktif chat mein WhatsApp)
 * Source game: Hitoshi MD. HTML maujood hai mein lib/richgames/sonic.html
 */
const { makeGame } = require('../../lib/richgames/send.cjs')

module.exports = makeGame({
  id: "sonic",
  title: "Sonic Speedy Dash",
  emoji: "🦔",
  command: ["sonic", "speedy", "speeddash"],
  help: ["sonic"]
})
