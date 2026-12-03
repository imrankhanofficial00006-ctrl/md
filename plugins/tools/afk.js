// cr: Abdul MD
const { setAfk } = require('../../lib/guard')

module.exports = {
  name: 'afk',
  command: ['afk'],
  category: 'tools',
  desc: 'Tandai khud ho raha AFK',
  usage: '[alasan]',
  run: async ({ sender, text, reply }) => {
    setAfk(sender, text.slice(0, 100))
    await reply(`💤 Aap abhi AFK${text ? `: ${text.slice(0, 100)}` : ''}\nLog jo mention aap hoga diya gaya pata hai. Bhejein paigham kya sirf ke liye wapis.`)
  }
}
