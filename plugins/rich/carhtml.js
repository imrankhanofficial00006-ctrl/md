// cr: Abdul MD
// Interactive HTML Game: 🏎️ Turbo Race — Abdul MD
'use strict'
const fs = require('fs')
const path = require('path')
const { sendHtml } = require('../../lib/richsend')

const HTML_PATH = path.join(__dirname, 'html', 'car.html')

module.exports = {
  name: 'carhtml',
  command: ["carhtml", "carrace"],
  category: 'premium', premium: true,
  emoji: '🏎️',
  desc: 'Turbo Highway Car Dodge HTML Game khelein',
  usage: '',
  run: async ({ sock, from, msg, reply }) => {
    try {
      const html = fs.readFileSync(HTML_PATH, 'utf8')
      await sendHtml(sock, from, html, { label: '🏎️ Turbo Race — Abdul MD', quoted: msg })
    } catch (err) {
      console.error('[CARHTML] error:', err.message)
      return reply('❌ Game load karne mein masla aa gaya hai, meherbani kar ke dobara koshish karein.')
    }
  }
}
