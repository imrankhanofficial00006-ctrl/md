// cr: Abdul MD
// Useful Interactive HTML Tool: 🕌 Zakat Calculator — Abdul MD
'use strict'
const fs = require('fs')
const path = require('path')
const { sendHtml } = require('../../lib/richsend')

const HTML_PATH = path.join(__dirname, 'html', 'zakat.html')

module.exports = {
  name: 'zakathtml',
  command: ["zakathtml", "zakathisab"],
  category: 'rich',
  emoji: '🕌',
  desc: "Interactive Zakat Calculator (2.5%) HTML App kholein",
  usage: '',
  run: async ({ sock, from, msg, reply }) => {
    try {
      const html = fs.readFileSync(HTML_PATH, 'utf8')
      await sendHtml(sock, from, html, { label: "\ud83d\udd4c Zakat Calculator \u2014 Abdul MD", quoted: msg })
    } catch (err) {
      return reply('❌ HTML App load karne mein masla aa gaya: ' + err.message)
    }
  }
}
