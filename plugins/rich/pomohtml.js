// cr: Abdul MD
// Useful Interactive HTML Tool: 🍅 Pomodoro Timer — Abdul MD
'use strict'
const fs = require('fs')
const path = require('path')
const { sendHtml } = require('../../lib/richsend')

const HTML_PATH = path.join(__dirname, 'html', 'pomo.html')

module.exports = {
  name: 'pomohtml',
  command: ["pomohtml", "focushtml"],
  category: 'rich',
  emoji: '🍅',
  desc: "Pomodoro Focus & Study Timer HTML App kholein",
  usage: '',
  run: async ({ sock, from, msg, reply }) => {
    try {
      const html = fs.readFileSync(HTML_PATH, 'utf8')
      await sendHtml(sock, from, html, { label: "\ud83c\udf45 Pomodoro Timer \u2014 Abdul MD", quoted: msg })
    } catch (err) {
      return reply('❌ HTML App load karne mein masla aa gaya: ' + err.message)
    }
  }
}
