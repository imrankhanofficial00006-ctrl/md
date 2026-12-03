// cr: Abdul MD
// Useful Interactive HTML Tool: 🔐 Password Studio — Abdul MD
'use strict'
const fs = require('fs')
const path = require('path')
const { sendHtml } = require('../../lib/richsend')

const HTML_PATH = path.join(__dirname, 'html', 'pass.html')

module.exports = {
  name: 'passhtml',
  command: ["passhtml", "pwgenhtml"],
  category: 'rich',
  emoji: '🔐',
  desc: "Interactive Password Generator Studio HTML App kholein",
  usage: '',
  run: async ({ sock, from, msg, reply }) => {
    try {
      const html = fs.readFileSync(HTML_PATH, 'utf8')
      await sendHtml(sock, from, html, { label: "\ud83d\udd10 Password Studio \u2014 Abdul MD", quoted: msg })
    } catch (err) {
      return reply('❌ HTML App load karne mein masla aa gaya: ' + err.message)
    }
  }
}
