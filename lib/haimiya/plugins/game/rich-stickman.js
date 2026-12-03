// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Game rich: Stickman (HTML interaktif chat mein WhatsApp)
 * Source game: Hitoshi MD. HTML maujood hai mein lib/richgames/stickman.html
 */
const { makeGame } = require('../../lib/richgames/send.cjs')

module.exports = makeGame({
  id: "stickman",
  title: "Stickman",
  emoji: "🕴️",
  command: ["stickman", "stick", "stickgame"],
  help: ["stickman"]
})
