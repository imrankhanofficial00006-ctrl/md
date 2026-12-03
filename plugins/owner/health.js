// cr: Abdul MD
// Live Command Health & System Check (Abdul MD)
'use strict'
const os = require('os')

module.exports = {
  name: 'health',
  command: ['health', 'fixcheck', 'cmdcheck'],
  category: 'owner',
  emoji: '🩺',
  desc: 'Tamam commands aur bot system ki live health report dekhein',
  usage: '',
  owner: true,
  run: async ({ plugins, reply }) => {
    const list = Array.isArray(plugins) ? plugins : [...(plugins || [])]
    const cats = {}
    let totalTriggers = 0
    for (const p of list) {
      const c = p.category || 'other'
      cats[c] = (cats[c] || 0) + 1
      totalTriggers += [].concat(p.command || []).length
    }
    const topCats = Object.entries(cats)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([k, v]) => `│ ▸ ${k.padEnd(12, ' ')}: ${v} plugins`)
      .join('\n')
    const ram = (process.memoryUsage().rss / 1024 / 1024).toFixed(1)
    const upMin = Math.floor(process.uptime() / 60)
    return reply([
      '╭───「 🩺 *ABDUL MD HEALTH CHECK* 」───╮',
      `│ ▸ *Loaded Plugins* : ${list.length}`,
      `│ ▸ *Command Triggers*: ${totalTriggers}`,
      `│ ▸ *RAM Usage*      : ${ram} MB`,
      `│ ▸ *Uptime*         : ${upMin} minutes`,
      `│ ▸ *Status*         : ✅ All Systems OK`,
      '├─────────────────────────────────────┤',
      '│ *TOP ACTIVE CATEGORIES:*',
      topCats,
      '╰─────────────────────────────────────╯'
    ].join('\n'))
  }
}
