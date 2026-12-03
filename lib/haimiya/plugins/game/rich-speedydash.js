// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Game rich: Speedy Dash (HTML interaktif chat mein WhatsApp)
 * Source game: Hitoshi MD. HTML maujood hai mein lib/richgames/speedydash.html
 */
const { makeGame } = require('../../lib/richgames/send.cjs')

module.exports = makeGame({
  id: "speedydash",
  title: "Speedy Dash",
  emoji: "⚡",
  command: ["speedydash", "speedydashgame"],
  help: ["speedydash"]
})
