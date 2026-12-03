// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Game rich: Angry Birds (HTML interaktif chat mein WhatsApp)
 * Source game: Hitoshi MD. HTML maujood hai mein lib/richgames/angrybirds.html
 */
const { makeGame } = require('../../lib/richgames/send.cjs')

module.exports = makeGame({
  id: "angrybirds",
  title: "Angry Birds",
  emoji: "🐦",
  command: ["angrybirds", "angrybird", "abirds"],
  help: ["angrybirds"]
})
