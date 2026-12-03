// cr: Abdul MD
// group/pinchat — ek file: metadata + code feature (gabungan se engine3/plugins/group/pinchat.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "pinchat",
  "command": [
    "pinchat",
    "pinmsg"
  ],
  "category": "group",
  "desc": "Pin Message important Group mein",
  "usage": ".pinchat (reply Message)",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": true,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/pinchat", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/pinchat.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'pinchat',
      alias: ['pinmsg', 'pinpesan'],
      category: 'group',
      description: 'Pin paigham important Group mein',
      usage: '.pinchat (reply paigham)',
      example: '.pinchat',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true,
      isAdmin: true,
      isBotAdmin: true
  };
  
  async function handler(m, { sock, args }) {
      if (!m.quoted || !m.quoted.key || !m.quoted.key.id) {
          await m.reply(
              `⚠️ *ᴠᴀʟɪᴅᴀsɪ ɢᴀɢᴀʟ*\n\n` +
              `> Paigham ko reply karein jo chahte hain di-pin!\n\n` +
              `*Istemal ka tareeqa:*\n` +
              `> Paigham ko reply karein → type karein \`.pinchat\`\n` +
              `> Optional: \`.pinchat 24\` (pin 24 ghanta)`
          );
          return;
      }
      
      let duration = 86400;
      if (args && args.length > 0 && args[0]) {
          const hours = parseInt(args[0]);
          if (!isNaN(hours) && hours >= 1 && hours <= 720) {
              duration = hours * 3600;
          }
      }
      
      try {
          const pinKey = {
              remoteJid: m.chat,
              fromMe: m.quoted.key.fromMe || false,
              id: m.quoted.key.id,
              participant: m.quoted.key.participant || m.quoted.sender
          };
          
          await sock.sendMessage(m.chat, {
              pin: pinKey,
              type: 1,
              time: duration
          });
          
          const durationText = duration >= 86400 
              ? `${Math.floor(duration / 86400)} Day` 
              : `${Math.floor(duration / 3600)} jam`;
          
          const successMsg = `✅ Kamyab pin paigham ye`;
          await m.reply(successMsg, { mentions: [m.sender] })
          
      } catch (error) {
          await m.reply(
              `❌ *ᴇʀʀᴏʀ*\n\n` +
              `> Nakaam mem-pin paigham.\n` +
              `> _${error.message}_`
          );
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
