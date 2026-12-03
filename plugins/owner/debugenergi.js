// cr: Abdul MD
// owner/debugenergi — ek file: metadata + code feature (gabungan se engine8/plugins/owner/debugenergi.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "debugenergi",
  "command": [
    "debugenergi",
    "deenergi",
    "debugenergy"
  ],
  "category": "owner",
  "desc": "Debug Energy user",
  "usage": "",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/debugenergi", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/debugenergi.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'debugenergi',
      alias: ['deenergi', 'debugenergy'],
      category: 'owner',
      description: 'Debug taqat user',
      isOwner: true,
      isEnabled: true
  }
  
  async function handler(m, { sock, db }) {
      const targetJid = m.mentionedJid?.[0] || m.quoted?.sender || m.sender
      const cleanJid = targetJid.replace(/@.+/g, '')
  
      console.log('[debug] targetJid:', targetJid)
      console.log('[debug] cleanJid:', cleanJid)
      console.log('[debug] keys in db:', Object.keys(db.data.users).slice(0, 5))
      console.log('[debug] raw before:', db.data.users[cleanJid]?.energi)
  
      const before = db.getUser(targetJid)
      const newEnergi = db.updateEnergi(targetJid, 10)
  
      console.log('[debug] updateEnergi nateeja:', newEnergi)
      console.log('[debug] raw after:', db.data.users[cleanJid]?.energi)
  
      const saved = await db.save()
      console.log('[debugenergi] save nateeja:', saved)
  
      const after = db.getUser(targetJid)
  
      await m.reply(
          `🔍 *DEBUG Taqat*\n\n` +
          `│ targetJid : ${targetJid}\n` +
          `│ cleanJid  : ${cleanJid}\n` +
          `│ Before    : ${before?.energi ?? 'null'}\n` +
          `│ After     : ${after?.energi ?? 'null'}\n` +
          `│ Raw After : ${db.data.users[cleanJid]?.energi ?? 'null'}\n` +
          `│ Nateeja    : ${newEnergi}\n` +
          `│ Saved     : ${saved}`
      )
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
