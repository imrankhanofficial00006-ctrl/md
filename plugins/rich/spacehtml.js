// cr: Abdul MD
// Interactive HTML Game: 🚀 Space Shooter — Abdul MD
'use strict'
const fs = require('fs')
const path = require('path')
const { sendHtml } = require('../../lib/richsend')

const HTML_PATH = path.join(__dirname, 'html', 'space.html')

module.exports = {
  name: 'spacehtml',
  command: ["spacehtml", "shooterhtml"],
  category: 'premium', premium: true,
  emoji: '🚀',
  desc: 'Space Shooter arcade HTML Game khelein',
  usage: '',
  run: async ({ sock, from, msg, reply }) => {
    try {
      const html = fs.readFileSync(HTML_PATH, 'utf8')
      await sendHtml(sock, from, html, { label: '🚀 Space Shooter — Abdul MD', quoted: msg })
    } catch (err) {
      console.error('[SPACEHTML] error:', err.message)
      return reply('❌ Game load karne mein masla aa gaya hai, meherbani kar ke dobara koshish karein.')
    }
  }
}
