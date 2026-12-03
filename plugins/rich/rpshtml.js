// cr: Abdul MD
// Interactive HTML Game: ✊ Pathar Kaghaz Qainchi — Abdul MD
'use strict'
const fs = require('fs')
const path = require('path')
const { sendHtml } = require('../../lib/richsend')

const HTML_PATH = path.join(__dirname, 'html', 'rps.html')

module.exports = {
  name: 'rpshtml',
  command: ["rpshtml", "patharkaghaz"],
  category: 'rich',
  emoji: '✊',
  desc: 'Pathar Kaghaz Qainchi HTML Game khelein',
  usage: '',
  run: async ({ sock, from, msg, reply }) => {
    try {
      const html = fs.readFileSync(HTML_PATH, 'utf8')
      await sendHtml(sock, from, html, { label: '✊ Pathar Kaghaz Qainchi — Abdul MD', quoted: msg })
    } catch (err) {
      console.error('[RPSHTML] error:', err.message)
      return reply('❌ Game load karne mein masla aa gaya hai, meherbani kar ke dobara koshish karein.')
    }
  }
}
