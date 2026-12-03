// cr: Abdul MD
// Interactive HTML Game: 🔨 Chuha Maaro — Abdul MD
'use strict'
const fs = require('fs')
const path = require('path')
const { sendHtml } = require('../../lib/richsend')

const HTML_PATH = path.join(__dirname, 'html', 'whack.html')

module.exports = {
  name: 'whackhtml',
  command: ["whackhtml", "chuhamaar"],
  category: 'rich',
  emoji: '🔨',
  desc: 'Chuha Maaro arcade HTML Game khelein',
  usage: '',
  run: async ({ sock, from, msg, reply }) => {
    try {
      const html = fs.readFileSync(HTML_PATH, 'utf8')
      await sendHtml(sock, from, html, { label: '🔨 Chuha Maaro — Abdul MD', quoted: msg })
    } catch (err) {
      console.error('[WHACKHTML] error:', err.message)
      return reply('❌ Game load karne mein masla aa gaya hai, meherbani kar ke dobara koshish karein.')
    }
  }
}
