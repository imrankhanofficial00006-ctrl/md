// cr: Abdul MD
// Useful Interactive HTML Tool: 🎨 Color Studio — Abdul MD
'use strict'
const fs = require('fs')
const path = require('path')
const { sendHtml } = require('../../lib/richsend')

const HTML_PATH = path.join(__dirname, 'html', 'color.html')

module.exports = {
  name: 'colorhtml',
  command: ["colorhtml", "ranghtml"],
  category: 'rich',
  emoji: '🎨',
  desc: "Interactive Color Picker & Hex Studio HTML App kholein",
  usage: '',
  run: async ({ sock, from, msg, reply }) => {
    try {
      const html = fs.readFileSync(HTML_PATH, 'utf8')
      await sendHtml(sock, from, html, { label: "\ud83c\udfa8 Color Studio \u2014 Abdul MD", quoted: msg })
    } catch (err) {
      return reply('❌ HTML App load karne mein masla aa gaya: ' + err.message)
    }
  }
}
