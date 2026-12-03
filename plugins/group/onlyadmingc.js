// cr: Abdul MD
// group/onlyadmingc — ek file: metadata + code feature (gabungan se engine1/plugins/group/onlyadmingc.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "onlyadmingc",
  "command": [
    "onlyadmingc",
    "adminonlygc",
    "oagc"
  ],
  "category": "group",
  "desc": "Set karein onlyadmin per Group (Separate se onlyadmin global)",
  "usage": ".onlyadmingc on|off|default|check karein",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/onlyadmingc", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/onlyadmingc.js'
  const module = { exports: {} }; const exports = module.exports;
  // plugins/group/onlyadmingc.js
  // Abdul MD ᴀɪ — ᴏɴʟʏᴀᴅᴍɪɴ ᴘᴇʀ ɢʀᴜᴘ
  // Mode per group: on (sirf admin) | off (sab ijazat, abaikan onlyadmin global) | default (shamil hon global)
  // Command: .onlyadmingc on|off|default|check karein
  // Gate dipanggil se handler.js ke zariye require('./plugins/group/onlyadmingc').isBlocked(...)
  
  const fs = require('fs')
  const path = require('path')
  
  const DB_PATH = path.join(process.cwd(), 'database', 'onlyadmin_gc.json')
  
  function loadAll() {
    try { return JSON.parse(fs.readFileSync(DB_PATH, 'utf8')) } catch { return {} }
  }
  function saveAll(data) {
    try {
      fs.mkdirSync(path.dirname(DB_PATH), { recursive: true })
      fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2))
    } catch (e) { console.error('[onlyadmingc] nakaam save karein:', e.message) }
  }
  function getMode(chat) {
    return loadAll()[chat] || 'default'
  }
  function setMode(chat, mode) {
    const all = loadAll()
    if (mode === 'default') delete all[chat]
    else all[chat] = mode
    saveAll(all)
  }
  
  /**
 * true = Message/command zaroori BLOCKED.
 * globalOnlyAdmin = status onlyadmin global bot (boolean) se setting-mu.
 */
  function isBlocked(chat, { isAdmin = false, isOwner = false, globalOnlyAdmin = false } = {}) {
    if (isAdmin || isOwner) return false
    const mode = getMode(chat)
    if (mode === 'on') return true
    if (mode === 'off') return false
    return !!globalOnlyAdmin
  }
  
  async function isGroupAdmin(sock, chat, jid) {
    try {
      const meta = await sock.groupMetadata(chat)
      const p = meta.participants.find(
        x => x.id === jid || x.jid === jid || x.lid === jid
      )
      return !!(p && (p.admin === 'admin' || p.admin === 'superadmin'))
    } catch { return false }
  }
  
  const pluginConfig = {
    name: 'onlyadmingc',
    alias: ['adminonlygc', 'oagc'],
    category: 'group',
    description: 'Set karein onlyadmin per group (Separate se onlyadmin global)',
    usage: '.onlyadmingc on|off|default|check karein',
    isGroup: true
  }
  
  async function handler(m, { sock }) {
    const chat = m.chat || m.key?.remoteJid
    const args = (m.args && m.args.length ? m.args : (m.text || '').trim().split(/\s+/).slice(1))
    const sub = (args[0] || '').toLowerCase()
    const mode = getMode(chat)
  
    const label = { on: 'Sirf admin ⭐', off: 'Tamam ijazat ✨', default: 'Shamil hon setting global 🌸' }
  
    const info = () => m.reply(
      `╭─❖ ᴏɴʟʏᴀᴅᴍɪɴ ɢʀᴜᴘ ❖─\n` +
      `┃ 🎀 Mode group ye : ${label[mode]}\n` +
      `╰──────────❖\n\n` +
      `Set karein (admin):\n` +
      `• .onlyadmingc on → sirf admin jo sakta hai istemal karein bot\n` +
      `• .onlyadmingc off → sab member sakta hai, agarche onlyadmin global on\n` +
      `• .onlyadmingc default → shamil hon onlyadmin global 💖`
    )
  
    if (!sub || sub === 'cek' || sub === 'info') return info()
  
    const ok = m.key?.fromMe || await isGroupAdmin(sock, chat, m.sender)
    if (!ok) return m.reply('Hehe, sirf admin group jo ijazat ngatur ye ya~ 🎀')
  
    if (!['on', 'off', 'default'].includes(sub)) return info()
    setMode(chat, sub)
    return m.reply(`Ready! Mode group ye abhi: *${label[sub]}* 💫`)
  }
  
  module.exports = { config: pluginConfig, handler, isBlocked, getMode, setMode }
  return module.exports
})
