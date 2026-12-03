// cr: Abdul MD
// Interactive HTML Game: 🐦 Flappy Bird — Abdul MD
'use strict'
const fs = require('fs')
const path = require('path')
const { sendHtml } = require('../../lib/richsend')

const HTML_PATH = path.join(__dirname, 'html', 'flappy.html')

module.exports = {
  name: 'flappyhtml',
  command: ["flappyhtml", "udanchidiya"],
  category: 'rich',
  emoji: '🐦',
  desc: 'Flappy Neon Bird HTML Game khelein',
  usage: '',
  run: async ({ sock, from, msg, reply }) => {
    try {
      const html = fs.readFileSync(HTML_PATH, 'utf8')
      await sendHtml(sock, from, html, { label: '🐦 Flappy Bird — Abdul MD', quoted: msg })
    } catch (err) {
      console.error('[FLAPPYHTML] error:', err.message)
      return reply('❌ Game load karne mein masla aa gaya hai, meherbani kar ke dobara koshish karein.')
    }
  }
}
