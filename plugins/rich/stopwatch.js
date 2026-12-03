// cr: Abdul MD
// Interactive HTML App: ⏱️ Neon Stopwatch — Abdul MD
'use strict'
const fs = require('fs')
const path = require('path')
const { sendHtml } = require('../../lib/richsend')
const HTML_PATH = path.join(__dirname, 'html', 'stopwatch.html')

module.exports = {
  name: 'stopwatch',
  command: ["stopwatch", "timerhtml"],
  category: 'rich',
  emoji: '⏱️',
  desc: 'Interactive Neon Stopwatch HTML card kholein',
  usage: '',
  run: async ({ sock, from, msg, reply }) => {
    try {
      const html = fs.readFileSync(HTML_PATH, 'utf8')
      await sendHtml(sock, from, html, { label: '⏱️ Neon Stopwatch — Abdul MD', quoted: msg })
    } catch (e) {
      return reply('❌ App load karne mein masla aa gaya hai.')
    }
  }
}
