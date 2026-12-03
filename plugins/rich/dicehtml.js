// cr: Abdul MD
// Useful Interactive HTML Tool: 🎲 Dice & Sikka — Abdul MD
'use strict'
const fs = require('fs')
const path = require('path')
const { sendHtml } = require('../../lib/richsend')

const HTML_PATH = path.join(__dirname, 'html', 'dice.html')

module.exports = {
  name: 'dicehtml',
  command: ["dicehtml", "rollhtml"],
  category: 'rich',
  emoji: '🎲',
  desc: "Interactive Multi-Dice & Sikka Roller HTML App kholein",
  usage: '',
  run: async ({ sock, from, msg, reply }) => {
    try {
      const html = fs.readFileSync(HTML_PATH, 'utf8')
      await sendHtml(sock, from, html, { label: "\ud83c\udfb2 Dice & Sikka \u2014 Abdul MD", quoted: msg })
    } catch (err) {
      return reply('❌ HTML App load karne mein masla aa gaya: ' + err.message)
    }
  }
}
