// cr: Abdul MD
// Useful Interactive HTML Tool: 📏 Smart Unit Converter — Abdul MD
'use strict'
const fs = require('fs')
const path = require('path')
const { sendHtml } = require('../../lib/richsend')

const HTML_PATH = path.join(__dirname, 'html', 'unit.html')

module.exports = {
  name: 'unithtml',
  command: ["unithtml", "converthtml"],
  category: 'rich',
  emoji: '📏',
  desc: "Smart Unit Converter HTML App kholein",
  usage: '',
  run: async ({ sock, from, msg, reply }) => {
    try {
      const html = fs.readFileSync(HTML_PATH, 'utf8')
      await sendHtml(sock, from, html, { label: "\ud83d\udccf Smart Unit Converter \u2014 Abdul MD", quoted: msg })
    } catch (err) {
      return reply('❌ HTML App load karne mein masla aa gaya: ' + err.message)
    }
  }
}
