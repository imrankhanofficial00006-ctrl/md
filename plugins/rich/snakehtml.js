// cr: Abdul MD
// Interactive HTML Game: 🐍 Neon Saamp — Abdul MD
'use strict'
const fs = require('fs')
const path = require('path')
const { sendHtml } = require('../../lib/richsend')

const HTML_PATH = path.join(__dirname, 'html', 'snake.html')

module.exports = {
  name: 'snakehtml',
  command: ["snakehtml", "saamp"],
  category: 'rich',
  emoji: '🐍',
  desc: 'Neon Saamp HTML Game khelein',
  usage: '',
  run: async ({ sock, from, msg, reply }) => {
    try {
      const html = fs.readFileSync(HTML_PATH, 'utf8')
      await sendHtml(sock, from, html, { label: '🐍 Neon Saamp — Abdul MD', quoted: msg })
    } catch (err) {
      console.error('[SNAKEHTML] error:', err.message)
      return reply('❌ Game load karne mein masla aa gaya hai, meherbani kar ke dobara koshish karein.')
    }
  }
}
