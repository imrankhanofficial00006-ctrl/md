// cr: Abdul MD
// Website Live Status, HTTP Code & Latency Checker
'use strict'
const axios = require('axios')

module.exports = {
  name: 'httpcheck',
  command: ['httpcheck', 'whoispro'],
  category: 'tools',
  emoji: '🌐',
  plain: true,
  desc: 'Kisi bhi website ka Live Status, Response Time (ms) aur Server Headers check karein',
  usage: '<url>',
  run: async ({ args, prefix, reply }) => {
    const p = prefix || '.'
    let url = (args[0] || '').trim()
    if (!url) return reply(`⚠️ Website link ya domain likhein.\n*Example:* \`${p}httpcheck google.com\``)
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url
    const t0 = Date.now()
    try {
      const r = await axios.get(url, { timeout: 12000, maxRedirects: 5, validateStatus: () => true })
      const ms = Date.now() - t0
      const ok = r.status >= 200 && r.status < 400
      return reply([
        '╭───「 🌐 *WEBSITE LIVE CHECK* 」───╮',
        `│ 🔗 *URL     :* ${url}`,
        `│ ${ok ? '🟢' : '🔴'} *Status  :* HTTP ${r.status} ${r.statusText || ''}`,
        `│ ⚡ *Latency :* ${ms} ms`,
        `│ 🖥️ *Server  :* ${r.headers?.server || 'Hidden'}`,
        `│ 📄 *Type    :* ${(r.headers?.['content-type'] || 'N/A').split(';')[0]}`,
        '╰───────────────────────────────────╯'
      ].join('\n'))
    } catch (e) {
      return reply(`🔴 *Website Offline / Unreachable:*\n${url}\n*Reason:* ${e.message}`)
    }
  }
}
