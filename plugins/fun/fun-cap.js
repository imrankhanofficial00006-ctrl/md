// cr: Abdul MD
// fun/fun-cap — ek file: metadata + code feature (gabungan se engine2/plugins/fun/fun-cap.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "cap",
    "delcap"
  ],
  "category": "fun",
  "owner": false,
  "group": true,
  "admin": true,
  "botAdmin": false,
  "desc": "Feature cap (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/fun-cap", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fun-cap.js'
  const __hmExports = {};
  let handler = async (m, { conn, text, command }) => {
    if (!m.isGroup) return m.reply('Sirf group ke liye hai')
  
    if (!global.db.data.cap) global.db.data.cap = {}
    if (!global.db.data.cap[m.chat]) global.db.data.cap[m.chat] = {}
  
    let who = m.mentionedJid[0]
      ? m.mentionedJid[0]
      : m.quoted
      ? m.quoted.sender
      : text.split(' ')[0].replace(/[^0-9]/g, '') + '@s.whatsapp.net'
  
    if (!who || who == '@s.whatsapp.net') {
      return m.reply('Tag/reply/daalein number')
    }
  
    if (command == 'delcap') {
      delete global.db.data.cap[m.chat][who]
      return conn.reply(
        m.chat,
        `Kamyab delete kar raha cap @${who.split('@')[0]}`,
        m,
        { mentions: [who] }
      )
    }
  
    let capText = text
      .replace(/@\d+/g, '')
      .replace(/[0-9]/g, '')
      .trim()
  
    if (!capText) return m.reply('Text likhein cap')
  
    global.db.data.cap[m.chat][who] = capText
  
    m.reply(`Kamyab set cap ${capText}`)
  }
  
  handler.before = async function (m, { conn }) {
    if (!m.isGroup || m.fromMe) return
  
    if (!global.db.data.cap) return
    if (!global.db.data.cap[m.chat]) return
  
    let cap = global.db.data.cap[m.chat][m.sender]
    if (!cap) return
  
    if (!global.db.data.capcd) global.db.data.capcd = {}
    if (!global.db.data.capcd[m.chat]) global.db.data.capcd[m.chat] = {}
  
    let cooldown = 10 * 60 * 1000
    let now = Date.now()
  
    let last = global.db.data.capcd[m.chat][m.sender] || 0
  
    if (now - last < cooldown) return
  
    global.db.data.capcd[m.chat][m.sender] = now
  
    let teks = [
      `Ehh ${cap} aaya`,
      `Awas gengs ${cap} appeared`,
      `Oalah ${cap} online bhi`,
      `Danger aaya si ${cap}`,
      `Jo awaited aaya bhi`,
      `Waduh maujood hai ${cap}`,
      `Si ${cap} shamil hon nimbrung`,
      `Loh loh ${cap} nongol`,
      `Dhyaan se sama ${cap}`,
      `Aakhirkar gerak bhi ${cap}`
    ]
  
    let hasil = teks[Math.floor(Math.random() * teks.length)]
  
    conn.reply(m.chat, hasil, m, {
      mentions: [m.sender]
    })
  }
  
  handler.help = ['cap', 'delcap']
  handler.tags = ['fun']
  handler.command = /^(cap|delcap)$/i
  handler.group = true
  handler.admin = true
  
  handler.register = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
