// cr: Abdul MD
// Useful Interactive HTML Tool: 📝 Quick Checklist — Abdul MD
'use strict'
const fs = require('fs')
const path = require('path')
const { sendHtml } = require('../../lib/richsend')

const HTML_PATH = path.join(__dirname, 'html', 'notes.html')

module.exports = {
  name: 'noteshtml',
  command: ["noteshtml", "todohtml"],
  category: 'rich',
  emoji: '📝',
  desc: "Quick Checklist & Notes HTML App kholein",
  usage: '',
  run: async ({ sock, from, msg, reply }) => {
    try {
      const html = fs.readFileSync(HTML_PATH, 'utf8')
      await sendHtml(sock, from, html, { label: "\ud83d\udcdd Quick Checklist \u2014 Abdul MD", quoted: msg })
    } catch (err) {
      return reply('❌ HTML App load karne mein masla aa gaya: ' + err.message)
    }
  }
}
