// cr: Abdul MD
// owner/addpartner — ek file: metadata + code feature (gabungan se engine3/plugins/owner/addpartner.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "addpartner",
  "command": [
    "addpartner",
    "delpartner",
    "listpartner"
  ],
  "category": "owner",
  "desc": "Kelola List partner bot",
  "usage": ".addpartner <nomor/@tag> [Day]\\n.delpartner <nomor/@tag>\\n.listpartner\\n.cekpartner <nomor/@tag>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/addpartner", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/addpartner.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
      name: 'addpartner',
      alias: ['delpartner', 'listpartner'],
      category: 'owner',
      description: 'Kelola list partner bot',
      usage: '.addpartner <nomor/@tag> [Day]\n.delpartner <nomor/@tag>\n.listpartner\n.cekpartner <nomor/@tag>',
      example: '.addpartner 6281234567890 30',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  function extractNumber(m) {
      if (m.mentionedJid?.length) return m.mentionedJid[0]
      if (m.quoted?.sender) return m.quoted.sender
  
      const text = m.args?.join(' ')?.trim() || ''
      const match = text.match(/(\d{10,15})/)
      if (match) return `${match[1]}@s.whatsapp.net`
  
      return null
  }
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      const cmd = m.command?.toLowerCase()
      if (!db.data.partner) db.data.partner = []
      if (cmd === 'addpartner') {
          const target = await extractNumber(m)
          if (!target) {
              return m.reply(
                  `🤝 *ᴀᴅᴅ ᴘᴀʀᴛɴᴇʀ*\n\n` +
                  `> Istemal ka tareeqa:\n` +
                  `> \`${m.prefix}addpartner @tag [din]\`\n` +
                  `> \`${m.prefix}addpartner 6281xxx 30\`\n\n` +
                  `> Default: 30 din`
              )
          }
          let targetNumber = target.replace(/@.+/g, '')
          if (targetNumber.startsWith('08')) {
              targetNumber = '62' + targetNumber.slice(1)
          }
          if (config.isOwner(targetNumber)) {
              return m.reply(`⚠️ @${targetNumber} ho chuka ban gaya owner!`, { mentions: [target] })
          }
          const existingIndex = db.data.partner.findIndex(p => p.id === targetNumber)
          const days = parseInt(m.args?.find(a => /^\d+$/.test(a) && a.length <= 4)) || 30
          const pushName = m.quoted?.pushName || m.pushName || 'Unknown'
          const now = Date.now()
          let newExpired
          let message = ''
          if (existingIndex !== -1) {
              const currentExpired = db.data.partner[existingIndex].expired || now
              const baseTime = currentExpired > now ? currentExpired : now
              newExpired = baseTime + (days * 24 * 60 * 60 * 1000)
              
              db.data.partner[existingIndex].expired = newExpired
              db.data.partner[existingIndex].name = pushName
              message = `Partner diperpanjang`
          } else {
              newExpired = now + (days * 24 * 60 * 60 * 1000)
              db.data.partner.push({
                  id: targetNumber,
                  expired: newExpired,
                  name: pushName,
                  addedAt: now
              })
              message = `Kamyabi se add ho gaya`
          }
  
          db.save()
  
          const expDate = new Date(newExpired).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
  
          await m.reply(
              `✅ Kamyab ${existingIndex !== -1 ? 'memperpanjang' : 'add kar raha hai'} partner @${targetNumber} dauran *${days} din*\nExpired: *${expDate}*`,
              { mentions: [target] }
          )
          return
      }
  
      if (cmd === 'delpartner') {
          const target = await extractNumber(m)
          if (!target) {
              return m.reply(`⚠️ Tag ya reply user jo chahte hain delete kiya gaya se partner.`)
          }
          let targetNumber = target.replace(/@.+/g, '')
          if (targetNumber.startsWith('08')) {
              targetNumber = '62' + targetNumber.slice(1)
          }
  
          const initialLength = db.data.partner.length
          db.data.partner = db.data.partner.filter(p => p.id !== targetNumber)
          
          if (db.data.partner.length < initialLength) {
              db.save()
              await m.reply(`✅ Kamyab delete kar raha @${targetNumber} se partner`, { mentions: [target] })
          } else {
              return m.reply(`⚠️ User wo nahi hai partner.`)
          }
          return
      }
  
      if (cmd === 'listpartner') {
          const partners = db.data.partner
          if (!partners.length) {
              return m.reply(`🤝 *ᴅᴀꜰᴛᴀʀ ᴘᴀʀᴛɴᴇʀ*\n\n> Abhi nahi maujood hai partner.`)
          }
  
          let txt = `🤝 *List PARTNER*\n\n`
          const mentions = []
          partners.forEach((p, i) => {
              const num = p.id
              const expDate = new Date(p.expired).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
              const remaining = Math.ceil((p.expired - Date.now()) / (1000 * 60 * 60 * 24))
              txt += `${i + 1}. @${num} — ${expDate} (${remaining > 0 ? remaining + 'd' : 'Expired'})\n`
              mentions.push(`${num}@s.whatsapp.net`)
          })
          txt += `\nTotal: *${partners.length}* partner`
          await m.reply(txt, { mentions })
          return
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
