// cr: Abdul MD
// owner/dmsg2 — ek file: metadata + code feature (gabungan se engine8/plugins/owner/dmsg2.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "dmsg2",
  "command": [
    "dmsg2",
    "delmsg2",
    "delother2"
  ],
  "category": "owner",
  "desc": "Delete kar raha hai Message",
  "usage": ".dmsg2 (reply Message)",
  "owner": true,
  "group": true,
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
module.exports = __hm.plugin("owner/dmsg2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/dmsg2.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const util = __hmDef(require("util"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms))
  
  const pluginConfig = {
      name: 'dmsg2',
      alias: ['delmsg2', 'delother2'],
      category: 'owner',
      description: 'Delete kar raha paigham',
      usage: '.dmsg2 (reply paigham)',
      isOwner: true,
      isGroup: true,
      cooldown: 3,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      if (!m.quoted) {
          return m.reply('❌ *Paigham ko reply karein jo chahte hain processed.*')
      }
  
      const chatId = m.chat
  
      try {
          const targetId = m.quoted.id
  
          const tempId = await sock.relayMessage(
              chatId,
              {
                  groupStatusMessageV2: {
                      message: {
                          extendedTextMessage: { text: '', contextInfo: { isGroupStatus: true } }
                      }
                  }
              },
              {}
          )
  
          const tempId2 = await sock.relayMessage(
              chatId,
              {
                  protocolMessage: {
                      key: { jid: chatId, fromMe: true, id: tempId },
                      type: 14,
                      editedMessage: {
                          extendedTextMessage: { text: '\0', contextInfo: { isGroupStatus: false } }
                      }
                  }
              },
              { messageId: targetId }
          )
  
          await delay(100)
  
          await Promise.allSettled([
              sock.sendMessage(chatId, { delete: { remoteJid: chatId, id: tempId, fromMe: true } }),
              sock.sendMessage(chatId, { delete: { remoteJid: chatId, id: tempId2, fromMe: true } }),
          ])
      } catch (err) {
          console.error('Error waqt mengeksekusi dmsg (Part 1):', err)
          await m.reply(te(m.prefix, m.command, m.pushName))
          return 
      }
  
      await delay(1000)
  
      try {
          const commandId = m.key.id 
  
          const tempId3 = await sock.relayMessage(
              chatId,
              {
                  groupStatusMessageV2: {
                      message: {
                          extendedTextMessage: { text: '', contextInfo: { isGroupStatus: true } }
                      }
                  }
              },
              {}
          )
  
          const tempId4 = await sock.relayMessage(
              chatId,
              {
                  protocolMessage: {
                      key: { jid: chatId, fromMe: true, id: tempId3 },
                      type: 14,
                      editedMessage: {
                          extendedTextMessage: { text: '\0', contextInfo: { isGroupStatus: false } }
                      }
                  },
              },
              { messageId: commandId }
          )
  
          await delay(100)
  
          await Promise.allSettled([
              sock.sendMessage(chatId, { delete: { remoteJid: chatId, id: tempId3, fromMe: true } }),
              sock.sendMessage(chatId, { delete: { remoteJid: chatId, id: tempId4, fromMe: true } }),
          ])
      } catch (err) {
          console.error('Error waqt delete kar raha trail cmd (Part 2):', err)
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
