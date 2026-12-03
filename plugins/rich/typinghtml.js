// cr: Abdul MD
'use strict'
const fs = require('fs')
const path = require('path')
const { sendHtml } = require('../../lib/richsend')
const HTML_PATH = path.join(__dirname, 'html', 'typing.html')

module.exports = {
  name: 'typinghtml',
  command: ["typinghtml"],
  category: 'rich',
  emoji: '⌨️',
  desc: "Interactive Typing Speed Test (WPM) HTML App kholein",
  usage: '',
  run: async ({ sock, from, msg, reply }) => {
    try {
      const html = fs.readFileSync(HTML_PATH, 'utf8')
      await sendHtml(sock, from, html, { label: "\u2328\ufe0f Typing Speed Test \u2014 Abdul MD", quoted: msg })
    } catch (err) {
      return reply('❌ HTML App load karne mein Error aa gaya: ' + err.message)
    }
  }
}
