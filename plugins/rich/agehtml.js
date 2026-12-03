// cr: Abdul MD
// Useful Interactive HTML Tool: 🎂 Umar Calculator — Abdul MD
'use strict'
const fs = require('fs')
const path = require('path')
const { sendHtml } = require('../../lib/richsend')

const HTML_PATH = path.join(__dirname, 'html', 'age.html')

module.exports = {
  name: 'agehtml',
  command: ["agehtml", "umarhtml"],
  category: 'rich',
  emoji: '🎂',
  desc: "Interactive Umar & Salgirah Calculator HTML App kholein",
  usage: '',
  run: async ({ sock, from, msg, reply }) => {
    try {
      const html = fs.readFileSync(HTML_PATH, 'utf8')
      await sendHtml(sock, from, html, { label: "\ud83c\udf82 Umar Calculator \u2014 Abdul MD", quoted: msg })
    } catch (err) {
      return reply('❌ HTML App load karne mein masla aa gaya: ' + err.message)
    }
  }
}
