// cr: Abdul MD
// Interactive HTML Game: 🔢 Neon 2048 — Abdul MD
'use strict'
const fs = require('fs')
const path = require('path')
const { sendHtml } = require('../../lib/richsend')

const HTML_PATH = path.join(__dirname, 'html', 'g2048.html')

module.exports = {
  name: 'g2048',
  command: ["g2048", "2048html"],
  category: 'rich',
  emoji: '🔢',
  desc: 'Neon 2048 puzzle HTML Game khelein',
  usage: '',
  run: async ({ sock, from, msg, reply }) => {
    try {
      const html = fs.readFileSync(HTML_PATH, 'utf8')
      await sendHtml(sock, from, html, { label: '🔢 Neon 2048 — Abdul MD', quoted: msg })
    } catch (err) {
      console.error('[G2048] error:', err.message)
      return reply('❌ Game load karne mein masla aa gaya hai, meherbani kar ke dobara koshish karein.')
    }
  }
}
