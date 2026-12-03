// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Game rich: Color Block Puzzle (HTML interaktif chat mein WhatsApp)
 * Source game: Hitoshi MD. HTML maujood hai mein lib/richgames/colorblock.html
 */
const { makeGame } = require('../../lib/richgames/send.cjs')

module.exports = makeGame({
  id: "colorblock",
  title: "Color Block Puzzle",
  emoji: "🧩",
  command: ["colorblock", "colorblockpuzzle", "cbp"],
  help: ["colorblock"]
})
