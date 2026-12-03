// cr: Abdul MD
// tools/afterread — ek file: metadata + code feature (gabungan se engine8/plugins/tools/afterread.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "afterread",
  "command": [
    "afterread"
  ],
  "category": "tools",
  "desc": "bhejein Message Text jo hoga destroyed kuch sec ke baad read kiya gaya",
  "usage": ".afterread <detik> <pesan>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/afterread", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/afterread.js'
  const __hmExports = {};
  const pluginConfig = {
    name: "afterread",
    alias: [],
    category: "tools",
    description: "Bhej raha paigham text jo hoga destroyed kuch second baad read kiya gaya",
    usage: ".afterread <second> <paigham>",
    example: ".afterread 10 Message secret",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock, args, text, prefix, command }) {
    const conn = sock || m.conn;
  
    if (!text) {
      return m.reply(
        `❌ *Format ghalat hai!*\n\n` +
        `> *Usage:* \`${prefix + command} <second> <paigham>\`\n` +
        `> *Misaal:* \`${prefix + command} 10 Salam, ye paigham khufiya\``
      );
    }
  
    let duration = 5; // Default 5 second
    let messageText = text;
  
    if (args.length > 0 && !isNaN(args[0])) {
      duration = parseInt(args[0], 10);
      messageText = args.slice(1).join(" ");
    }
  
    if (!messageText) {
      messageText = "this message will disappear.";
    }
  
    try {
      await conn.relayMessage(
        m.chat,
        {
          extendedTextMessage: {
            text: messageText,
            previewType: 0,
            contextInfo: {
              expiration: 0,
              ephemeralSettingTimestamp: Date.now(),
              disappearingMode: {
                initiator: 0,
                trigger: 1
              },
              afterReadDuration: duration
            },
            inviteLinkGroupTypeV2: 0
          }
        },
        {}
      );
    } catch (err) {
      console.error("[AfterRead Error]", err);
      return m.reply(`⚠️ *Bhejne mein nakami hui paigham afterread:* ${err.message || err}`);
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
