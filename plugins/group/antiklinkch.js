// cr: Abdul MD
// group/antiklinkch — ek file: metadata + code feature (gabungan se engine7/plugins/group/antiklinkch.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "antilinkch",
  "command": [
    "antilinkch"
  ],
  "category": "group",
  "desc": "Abdul MD Feature",
  "usage": "",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/antiklinkch", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/antiklinkch.js'
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const pluginConfig = {
    name: "antilinkch",
    alias: [],
    category: "group",
    description: "Abdul MD Feature",
    usage: "",
    example: "",
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 3,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { args, isAdmin, isOwner }) {
    if (!m.isGroup) return m.reply("Feature ye sirf sakta hai istemal hota hai Group mein.")
    if (!(isAdmin || isOwner)) return m.reply("Sirf admin ke liye hai.")
  
    global.db.data.chats = global.db.data.chats || {}
    global.db.data.chats[m.chat] = global.db.data.chats[m.chat] || {}
  
    if (!args[0]) {
      return m.reply("Use karein:\n.antilinkch on / off")
    }
  
    if (args[0] === "on") {
      if (global.db.data.chats[m.chat].antilinkch) {
        return m.reply("Antilink channel ho chuka on.")
      }
      global.db.data.chats[m.chat].antilinkch = true
      return m.reply("✅ Antilink channel kamyab enabled.")
    }
  
    if (args[0] === "off") {
      if (!global.db.data.chats[m.chat].antilinkch) {
        return m.reply("Antilink channel ho chuka off.")
      }
      global.db.data.chats[m.chat].antilinkch = false
      return m.reply("❌ Antilink channel kamyab turned OFF.")
    }
  
    return m.reply("Option valid nahi hai.\nUse karein:\n.antilinkch on / off")
  }
  
  handler.before = async (m, { conn, isBotAdmin, usedPrefix, isAdmin }) => {
    if (!m.isGroup) return
    if (!isBotAdmin) return
  
    if (typeof m.text === "string") {
      const txt = m.text.toLowerCase()
      if (txt.startsWith((usedPrefix || ".") + "antilinkch")) return
    }
  
    global.db.data.chats = global.db.data.chats || {}
    global.db.data.chats[m.chat] = global.db.data.chats[m.chat] || {}
  
    if (!global.db.data.chats[m.chat].antilinkch) return
  
    let text = m.text || ''
  
    let isChannel = /https?:\/\/(www\.)?whatsapp\.com\/channel\/[^\s]+/i.test(text)
  
    if (!isChannel) return
  
    if (isAdmin) return
  
    try {
      await conn.sendMessage(m.chat, {
        delete: {
          remoteJid: m.chat,
          fromMe: false,
          id: m.key.id,
          participant: m.sender
        }
      })
    } catch {}
  
    let who = m.mentionedJid[0] || m.quoted?.sender || m.sender
  
    return conn.sendMessage(m.chat, {
      text: `@${who.split('@')[0]} forbidden share link Channel yahan.`,
      mentions: [who]
    })
  }
  
  handler.admin = true
  handler.botAdmin = true
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
