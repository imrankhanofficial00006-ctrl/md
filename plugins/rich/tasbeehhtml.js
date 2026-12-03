// cr: Abdul MD
// Interactive HTML App: 📿 Digital Tasbeeh — Abdul MD
'use strict'
const fs = require('fs')
const path = require('path')
const { sendHtml } = require('../../lib/richsend')
const HTML_PATH = path.join(__dirname, 'html', 'tasbeeh.html')

module.exports = {
  name: 'tasbeehhtml',
  command: ["tasbeehhtml", "zikrhtml"],
  category: 'rich',
  emoji: '📿',
  desc: 'Digital Tasbeeh HTML Counter kholein',
  usage: '',
  run: async ({ sock, from, msg, reply }) => {
    try {
      const html = fs.readFileSync(HTML_PATH, 'utf8')
      await sendHtml(sock, from, html, { label: '📿 Digital Tasbeeh — Abdul MD', quoted: msg })
    } catch (e) {
      return reply('❌ App load karne mein masla aa gaya hai.')
    }
  }
}
