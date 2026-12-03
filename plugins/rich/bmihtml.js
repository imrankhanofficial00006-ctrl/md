// cr: Abdul MD
// Useful Interactive HTML Tool: ⚖️ BMI & Healthy — Abdul MD
'use strict'
const fs = require('fs')
const path = require('path')
const { sendHtml } = require('../../lib/richsend')

const HTML_PATH = path.join(__dirname, 'html', 'bmi.html')

module.exports = {
  name: 'bmihtml',
  command: ["bmihtml", "fithtml"],
  category: 'rich',
  emoji: '⚖️',
  desc: "Interactive BMI & Healthy Calculator HTML App kholein",
  usage: '',
  run: async ({ sock, from, msg, reply }) => {
    try {
      const html = fs.readFileSync(HTML_PATH, 'utf8')
      await sendHtml(sock, from, html, { label: "\u2696\ufe0f BMI & Healthy \u2014 Abdul MD", quoted: msg })
    } catch (err) {
      return reply('❌ HTML App load karne mein masla aa gaya: ' + err.message)
    }
  }
}
