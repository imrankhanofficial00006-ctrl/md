// cr: Abdul MD
// group/Group-ammode — ek file: metadata + code feature (gabungan se engine2/plugins/group/Group-ammode.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "ammode",
    "modeam"
  ],
  "category": "group",
  "owner": true,
  "group": true,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature ammode (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/Group-ammode", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/Group-ammode.js'
  const __hmExports = {};
  /*
  ==========================================================
  Plugins By © Abdul MD — Toggle AM Mode 
  ==========================================================
  */
  
  let handler = async (m, { args, isAdmin, isOwner }) => {
    // Pengecekan manual jaise mein code antitagsw
    if (!m.isGroup) return m.reply("Feature ye sirf sakta hai istemal hota hai mein group.")
    if (!(isAdmin || isOwner)) return m.reply("Sorry, feature ye sirf ke liye owner.")
  
    // init db chats
    if (!global.db.data.chats) global.db.data.chats = {}
    if (!global.db.data.chats[m.chat]) global.db.data.chats[m.chat] = {}
  
    let chat = global.db.data.chats[m.chat]
  
    if (!args[0]) {
      return m.reply(
  `Istemal karein:
  .ammode on / off
 
 Note:
 Enabling mode Alight Motion Premium Free ke liye tamam member group.`
      )
    }
  
    if (args[0] === "on") {
      if (chat.am_mode) return m.reply("AM Mode ho chuka on Group mein ye.")
  
      chat.am_mode = true
  
      return m.reply(`✅ *AM MODE On!*\n\nGroup ye abhi beralih mode mein Sirf Alight Motion Premium.\nPoora member sakta hai use kar raha hai feature AM Prem taur par Free! Type karein *.ammenu* ke liye dekh raha hai feature.`)
    }
  
    if (args[0] === "off") {
      if (!chat.am_mode) return m.reply("AM Mode ho chuka off.")
  
      chat.am_mode = false
      return m.reply("❌ *AM MODE TURNED OFF!*\n\nFeature Alight Motion wapas normal (Sirf Premium).")
    }
  
    return m.reply("Option valid nahi hai. Use karein 'on' ya 'off'.")
  }
  
  handler.command = /^(ammode|modeam)$/i
  handler.help = [
    "ammode on",
    "ammode off"
  ]
  handler.tags = ["group"]
  handler.group = true
  handler.owner = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
