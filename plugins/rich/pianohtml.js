// cr: Abdul MD
'use strict'
const fs = require('fs')
const path = require('path')
const { sendHtml } = require('../../lib/richsend')
const HTML_PATH = path.join(__dirname, 'html', 'piano.html')

module.exports = {
  name: 'pianohtml',
  command: ["pianohtml"],
  category: 'rich',
  emoji: '🎹',
  desc: "Interactive Mini Neon Piano HTML App kholein",
  usage: '',
  run: async ({ sock, from, msg, reply }) => {
    try {
      const html = fs.readFileSync(HTML_PATH, 'utf8')
      await sendHtml(sock, from, html, { label: "\ud83c\udfb9 Mini Neon Piano \u2014 Abdul MD", quoted: msg })
    } catch (err) {
      return reply('❌ HTML App load karne mein Error aa gaya: ' + err.message)
    }
  }
}
