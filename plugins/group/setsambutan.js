// cr: Abdul MD
// .setsambutan — set karein paigham sambutan owner (Auto Sambut) Group mein ye. Text ijazat kuch Row.
const { getDatabase } = require('../../lib/ext/src/lib/haimiya-database.js')

const DEFAULT = 'Salam {user}! Khush Aamdeed wapas 🙇‍♂️'
const UNITS = { s: 1e3, m: 6e4, h: 36e5, d: 864e5, w: 6048e5 }
const parseTime = (s) => {
  const m = String(s || '').match(/^([\d.]+)\s*([smhdw])/i)
  return m ? parseFloat(m[1]) * UNITS[m[2].toLowerCase()] : null
}
const fmt = (ms) => (ms < 6e4 ? `${ms / 1e3} second` : ms < 36e5 ? `${ms / 6e4} minute` : ms < 864e5 ? `${ms / 36e5} jam` : `${ms / 864e5} Day`)

module.exports = {
  name: 'setsambutan',
  command: ['setsambutan', 'setsambut'],
  category: 'group',
  desc: 'Set karein paigham sambutan owner (Auto Sambut) Group mein ye',
  usage: '<text> | on | off | tes | reset | delay <2h>',
  owner: true,
  group: true,
  run: async ({ from, body, prefix, reply, sock, msg }) => {
    const db = getDatabase()
    const g = db.getGroup(from) || {}
    const cfg = g.autoSambut || { enabled: false, delayMs: 2 * 60 * 60 * 1000, pesanList: [DEFAULT], lastChats: {} }
    if (!Array.isArray(cfg.pesanList) || !cfg.pesanList.length) cfg.pesanList = [DEFAULT]
    const save = () => { db.setGroup(from, { autoSambut: cfg }); if (db.save) db.save() }

    const raw = String(body || '').replace(/^\S+\s*/, '').trim() // pertahankan Row naya
    const sub = raw.split(/\s+/)[0].toLowerCase()

    if (!raw) {
      return reply(
        `*SET SAMBUTAN*\nStatus: *${cfg.enabled ? 'Active' : 'Dead'}* • Idle: *${fmt(cfg.delayMs || 72e5)}*\nMessage waqt ye:\n${cfg.pesanList.map((t, i) => `${i + 1}. ${t}`).join('\n')}\n\n` +
          `${prefix}setsambutan <text> — badlein paigham & on karein (ijazat kuch Row)\n${prefix}setsambutan on | off\n${prefix}setsambutan delay 2h\n${prefix}setsambutan tes\n${prefix}setsambutan reset\n\n_Placeholder: {user} = mention owner, {name} = naam owner_`
      )
    }
    if (sub === 'on' || sub === 'off') { cfg.enabled = sub === 'on'; save(); return reply(`✅ Auto sambut ${cfg.enabled ? 'enabled' : 'turned OFF'} Group mein ye.`) }
    if (sub === 'reset') { cfg.pesanList = [DEFAULT]; save(); return reply('♻️ Paigham sambutan returned ke default.') }
    if (sub === 'delay') {
      const ms = parseTime(raw.split(/\s+/)[1])
      if (!ms) return reply(`Format waqt ghalat. Misaal: ${prefix}setsambutan delay 2h (s/m/h/d/w)`)
      cfg.delayMs = ms; save(); return reply(`⏱️ Owner disambut baad idle *${fmt(ms)}*.`)
    }
    if (sub === 'tes' || sub === 'test') {
      const sender = msg?.key?.participant || msg?.participant || ''
      const num = String(sender).split('@')[0].split(':')[0]
      const t = String(cfg.pesanList[Math.floor(Math.random() * cfg.pesanList.length)]).replace(/\{user\}/gi, `@${num}`).replace(/\{name\}/gi, msg?.pushName || 'owner')
      return sock.sendMessage(from, { text: t, mentions: sender ? [sender] : [] })
    }
    cfg.pesanList = [raw.slice(0, 1500)]
    cfg.enabled = true
    save()
    return reply(`✅ Paigham sambutan configured & enabled:\n${cfg.pesanList[0]}`)
  }
}
