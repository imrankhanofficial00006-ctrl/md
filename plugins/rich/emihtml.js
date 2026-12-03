// cr: Abdul MD
// Useful Interactive HTML Tool: 💳 Qist / EMI Calculator — Abdul MD
'use strict'
const fs = require('fs')
const path = require('path')
const { sendHtml } = require('../../lib/richsend')

const HTML_PATH = path.join(__dirname, 'html', 'emi.html')

module.exports = {
  name: 'emihtml',
  command: ["emihtml", "qisthtml"],
  category: 'rich',
  emoji: '💳',
  desc: "Monthly Qist / EMI Calculator HTML App kholein",
  usage: '',
  run: async ({ sock, from, msg, reply }) => {
    try {
      const html = fs.readFileSync(HTML_PATH, 'utf8')
      await sendHtml(sock, from, html, { label: "\ud83d\udcb3 Qist / EMI Calculator \u2014 Abdul MD", quoted: msg })
    } catch (err) {
      return reply('❌ HTML App load karne mein masla aa gaya: ' + err.message)
    }
  }
}
