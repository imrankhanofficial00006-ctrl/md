// cr: Abdul MD
'use strict'
const fs = require('fs')
const path = require('path')
const { sendHtml } = require('../../lib/richsend')
const HTML_PATH = path.join(__dirname, 'html', 'draw.html')

module.exports = {
  name: 'drawhtml',
  command: ["drawhtml"],
  category: 'rich',
  emoji: '🖌️',
  desc: "Interactive Neon Drawing Pad HTML App kholein",
  usage: '',
  run: async ({ sock, from, msg, reply }) => {
    try {
      const html = fs.readFileSync(HTML_PATH, 'utf8')
      await sendHtml(sock, from, html, { label: "\ud83d\udd8c\ufe0f Neon Drawing Pad \u2014 Abdul MD", quoted: msg })
    } catch (err) {
      return reply('❌ HTML App load karne mein Error aa gaya: ' + err.message)
    }
  }
}
