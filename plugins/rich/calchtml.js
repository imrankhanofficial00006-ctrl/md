// cr: Abdul MD
// Interactive HTML App: 🧮 Neon Calculator — Abdul MD
'use strict'
const fs = require('fs')
const path = require('path')
const { sendHtml } = require('../../lib/richsend')
const HTML_PATH = path.join(__dirname, 'html', 'calc.html')

module.exports = {
  name: 'calchtml',
  command: ["calchtml", "hisabhtml"],
  category: 'rich',
  emoji: '🧮',
  desc: 'Interactive Neon HTML Calculator kholein',
  usage: '',
  run: async ({ sock, from, msg, reply }) => {
    try {
      const html = fs.readFileSync(HTML_PATH, 'utf8')
      await sendHtml(sock, from, html, { label: '🧮 Neon Calculator — Abdul MD', quoted: msg })
    } catch (e) {
      return reply('❌ App load karne mein masla aa gaya hai.')
    }
  }
}
