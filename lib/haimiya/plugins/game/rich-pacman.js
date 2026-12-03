// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Game rich: Pac-Man (HTML interaktif chat mein WhatsApp)
 * Source game: Hitoshi MD. HTML maujood hai mein lib/richgames/pacman.html
 */
const { makeGame } = require('../../lib/richgames/send.cjs')

module.exports = makeGame({
  id: "pacman",
  title: "Pac-Man",
  emoji: "🟡",
  command: ["pacman", "pac"],
  help: ["pacman"]
})
