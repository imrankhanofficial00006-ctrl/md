// cr: Abdul MD
// Useful Interactive HTML Tool: 🧾 Bill Splitter — Abdul MD
'use strict'
const fs = require('fs')
const path = require('path')
const { sendHtml } = require('../../lib/richsend')

const HTML_PATH = path.join(__dirname, 'html', 'bill.html')

module.exports = {
  name: 'billhtml',
  command: ["billhtml", "billsplit"],
  category: 'rich',
  emoji: '🧾',
  desc: "Bill Splitter & Tip Calculator HTML App kholein",
  usage: '',
  run: async ({ sock, from, msg, reply }) => {
    try {
      const html = fs.readFileSync(HTML_PATH, 'utf8')
      await sendHtml(sock, from, html, { label: "\ud83e\uddfe Bill Splitter \u2014 Abdul MD", quoted: msg })
    } catch (err) {
      return reply('❌ HTML App load karne mein masla aa gaya: ' + err.message)
    }
  }
}
