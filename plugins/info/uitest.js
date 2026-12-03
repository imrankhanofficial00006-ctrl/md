// cr: Abdul MD
// .uitest — diagnosa: kanal kya jo sakta hai istemal hota hai Button mein mein Card HTML (clipboard, share, sendPrompt)
const richui = require('../../lib/richui')

module.exports = {
  name: 'uitest',
  command: ['uitest', 'tesui'],
  category: 'info',
  emoji: '🧪',
  desc: 'Tes kanal Button par Card HTML',
  run: async ({ sock, from, prefix, reply }) => {
    try {
      const card = richui.uiTest({ prefix })
      await richui.sendHtml(sock, from, card.html, card.label)
    } catch (err) {
      await reply(`Nakaam bana raha Card tes: ${err.message}`)
    }
  }
}
