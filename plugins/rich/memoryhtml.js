// cr: Abdul MD
// Interactive HTML Game: 🃏 Yaadasht Match — Abdul MD
'use strict'
const fs = require('fs')
const path = require('path')
const { sendHtml } = require('../../lib/richsend')

const HTML_PATH = path.join(__dirname, 'html', 'memory.html')

module.exports = {
  name: 'memoryhtml',
  command: ["memoryhtml", "yaadasht"],
  category: 'rich',
  emoji: '🃏',
  desc: 'Yaadasht Card Match HTML Game khelein',
  usage: '',
  run: async ({ sock, from, msg, reply }) => {
    try {
      const html = fs.readFileSync(HTML_PATH, 'utf8')
      await sendHtml(sock, from, html, { label: '🃏 Yaadasht Match — Abdul MD', quoted: msg })
    } catch (err) {
      console.error('[MEMORYHTML] error:', err.message)
      return reply('❌ Game load karne mein masla aa gaya hai, meherbani kar ke dobara koshish karein.')
    }
  }
}
