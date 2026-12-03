// cr: Abdul MD
// Interactive HTML App: 🎡 Lucky Spin — Abdul MD
'use strict'
const fs = require('fs')
const path = require('path')
const { sendHtml } = require('../../lib/richsend')
const HTML_PATH = path.join(__dirname, 'html', 'spinwheel.html')

module.exports = {
  name: 'spinwheel',
  command: ["spinwheel", "charkhi"],
  category: 'rich',
  emoji: '🎡',
  desc: 'Lucky Spin Charkhi HTML game khelein',
  usage: '',
  run: async ({ sock, from, msg, reply }) => {
    try {
      const html = fs.readFileSync(HTML_PATH, 'utf8')
      await sendHtml(sock, from, html, { label: '🎡 Lucky Spin — Abdul MD', quoted: msg })
    } catch (e) {
      return reply('❌ App load karne mein masla aa gaya hai.')
    }
  }
}
