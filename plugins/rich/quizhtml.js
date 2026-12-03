// cr: Abdul MD
'use strict'
const fs = require('fs')
const path = require('path')
const { sendHtml } = require('../../lib/richsend')
const HTML_PATH = path.join(__dirname, 'html', 'quiz.html')

module.exports = {
  name: 'quizhtml',
  command: ["quizhtml"],
  category: 'rich',
  emoji: '🧠',
  desc: "Interactive GK Quiz Game HTML App kholein",
  usage: '',
  run: async ({ sock, from, msg, reply }) => {
    try {
      const html = fs.readFileSync(HTML_PATH, 'utf8')
      await sendHtml(sock, from, html, { label: "\ud83e\udde0 Smart GK Quiz \u2014 Abdul MD", quoted: msg })
    } catch (err) {
      return reply('❌ HTML App load karne mein Error aa gaya: ' + err.message)
    }
  }
}
