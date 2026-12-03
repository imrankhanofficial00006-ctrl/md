// cr: Abdul MD
// group/antivirtex — ek file: metadata + code feature (gabungan se engine7/plugins/group/antivirtex.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "antivirtex",
  "command": [
    "antivirtexgc",
    "antivtxt",
    "antitxtv"
  ],
  "category": "group",
  "desc": "delete karein automatic Message jo mengandung Character ajeeb/virtex Group mein",
  "usage": ".antivirtex on/off",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/antivirtex", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/antivirtex.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const pluginConfig = {
      name: 'antivirtex',
      alias: ['antivirtexgc', 'antivtxt', 'antitxtv'],
      category: 'group',
      description: 'Delete karein automatic paigham jo mengandung Character ajeeb/virtex Group mein',
      usage: '.antivirtex on/off',
      example: '.antivirtex on',
      isAdmin: true,
      isGroup: true,
      cooldown: 3,
      isEnabled: true
  }
  
  function isVirtex(text) {
      if (!text || typeof text !== 'string') return false
      
      const virtexPatterns = [
          /[\x00-\x1F\x7F]/g,
          /[\u200B-\u200D\uFEFF]/g,
          /[\uD800-\uDFFF]{2,}/g,
          /[^\x20-\x7E\x0A\x0D\u0600-\u06FF\u4E00-\u9FFF\u3040-\u309F\u30A0-\u30FF]/g,
          /(.)\1{20,}/g,
          /.{500,}/g,
          /[\u2000-\u200F\uFEFF\u00AD-\uFFFF]/g,
          /[\u0300-\u036F]{5,}/g
      ]    
      for (const pattern of virtexPatterns) {
          if (pattern.test(text)) return true
      }
      
      let unicodeCount = 0
      for (let i = 0; i < text.length; i++) {
          const code = text.charCodeAt(i)
          if (code > 0x7F && code < 0x0600) unicodeCount++
          if (code > 0x06FF && code < 0x4E00) unicodeCount++
          if (code > 0x9FFF && code < 0x3040) unicodeCount++
          if (code > 0x30FF && code < 0x1100) unicodeCount++
      }
      if (unicodeCount > text.length * 0.7) return true
      
      return false
  }
  
  async function handler(m, { sock, db }) {
      const args = m.args || []
      const mode = args[0]?.toLowerCase()
      
      const groupData = db.getGroup(m.chat) || {}
      const currentStatus = groupData.antivirtex === true
      
      if (mode === 'on') {
          if (currentStatus) {
              return m.reply(
                  `⚠️ *ᴀɴᴛɪᴠɪʀᴛᴇx ᴀʟʀᴇᴀᴅʏ ᴀᴄᴛɪᴠᴇ*\n\n` +
                  `> Status: *✅ ON*\n` +
                  `> Anti virtex ho chuka on Group mein ye.`
              )
          }
          db.setGroup(m.chat, { antivirtex: true })
          m.react('✅')
          return m.reply(
              `✅ *ᴀɴᴛɪᴠɪʀᴛᴇx ᴀᴋᴛɪꜰ*\n\n` +
              `> Paigham jo mengandung Character ajeeb/virtex hoga automatic delete kiya gaya.\n` +
              `> Istemal karein \`.antivirtex off\` ke liye disabling.`
          )
      }
      
      if (mode === 'off') {
          if (!currentStatus) {
              return m.reply(
                  `⚠️ *ᴀɴᴛɪᴠɪʀᴛᴇx ᴀʟʀᴇᴀᴅʏ ɪɴᴀᴄᴛɪᴠᴇ*\n\n` +
                  `> Status: *❌ OFF*\n` +
                  `> Anti virtex ho chuka off Group mein ye.`
              )
          }
          db.setGroup(m.chat, { antivirtex: false })
          m.react('❌')
          return m.reply(
              `❌ *ᴀɴᴛɪᴠɪʀᴛᴇx ɴᴏɴᴀᴋᴛɪꜰ*\n\n` +
              `> Paigham virtex nahi hoga delete kiya gaya dobara.`
          )
      }
      
      const status = currentStatus ? '✅ ACTIVE' : '❌ INACTIVE'
      
      m.reply(
          `🛡️ *ᴀɴᴛɪᴠɪʀᴛᴇx*\n\n` +
          `╭┈┈⬡「 📋 *sᴛᴀᴛᴜs* 」\n` +
          `┃ 🔔 sᴛᴀᴛᴜs: ${status}\n` +
          `╰┈┈⬡\n\n` +
          `> *Usage:*\n` +
          `> \`${m.prefix}antivirtex on\` - On karein\n` +
          `> \`${m.prefix}antivirtex off\` - Off karein`
      )
  }
  
  async function antivirtexListener(sock) {
      const db = getDatabase()
      
      sock.ev.on('messages.upsert', async ({ messages, type }) => {
          if (type !== 'notify') return
          
          for (const msg of messages) {
              try {
                  const jid = msg.key?.remoteJid
                  if (!jid || !jid.endsWith('@g.us')) continue
                  
                  const groupData = db.getGroup(jid) || {}
                  if (!groupData.antivirtex) continue
                  
                  let text = ''
                  const message = msg.message
                  
                  if (message?.conversation) text = message.conversation
                  else if (message?.extendedTextMessage?.text) text = message.extendedTextMessage.text
                  else if (message?.imageMessage?.caption) text = message.imageMessage.caption
                  else if (message?.videoMessage?.caption) text = message.videoMessage.caption
                  else if (message?.documentMessage?.caption) text = message.documentMessage.caption
                  
                  if (text && isVirtex(text)) {
                      await sock.sendMessage(jid, { delete: msg.key })
                      
                      const sender = msg.key.participant || msg.participant || msg.key.remoteJid
                      await sock.sendMessage(jid, {
                          text: `🚫 *ᴠɪʀᴛᴇx ᴅᴇᴛᴇᴄᴛᴇᴅ*\n\n> Paigham se @${sender?.split('@')[0]} ho chuka delete kiya gaya kyunke mengandung Character ajeeb/virtex!`,
                          mentions: [sender]
                      })
                      
                      console.log(`[AntiVirtex] Paigham virtex delete kiya gaya di ${jid} se ${sender}`)
                  }
              } catch (err) {
                  console.error('[AntiVirtex] Error:', err.message)
              }
          }
      })
      
      console.log('✅ AntiVirtex Listener Ready!')
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "antivirtexListener", { enumerable: true, get: () => antivirtexListener });
  return __hmExports
})
