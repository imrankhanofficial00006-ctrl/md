// cr: Abdul MD
// group/tesgoodbye — ek file: metadata + code feature (gabungan se engine8/plugins/group/tesgoodbye.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "tesgoodbye",
  "command": [
    "tesgoodbye",
    "testgoodbye",
    "tesgb",
    "cekgoodbye"
  ],
  "category": "group",
  "desc": "Preview/test Display goodbye message Group mein ye",
  "usage": ".tesgoodbye [@user]",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/tesgoodbye", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tesgoodbye.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e8.js"));
  const { sendGoodbyeMessage } = require("../../lib/ext/plugins/e8/group/goodbye.js");
  
  const pluginConfig = {
    name: "tesgoodbye",
    alias: ["testgoodbye", "tesgb", "cekgoodbye"],
    category: "group",
    description: "Preview/test Display goodbye paigham Group mein ye",
    usage: ".tesgoodbye [@user]",
    example: ".tesgoodbye @user",
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    isAdmin: true,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    try {
      const mentioned = m.mentionedJid?.[0] || m.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0];
      const quoted    = m.quoted?.sender || m.quoted?.participant;
      const target     = mentioned || quoted || m.sender;
  
      m.react("🕕");
  
      const groupMeta = await sock.groupMetadata(m.chat);
  
      const ok = await sendGoodbyeMessage(sock, m.chat, target, groupMeta, { force: true });
  
      if (ok) {
        m.react("✅");
      } else {
        m.react("☢");
        return m.reply(
          `╔═══════════════════╗\n║  ⚠️ *ᴛᴇs ɢᴀɢᴀʟ*\n╚═══════════════════╝\n\n` +
          `> Bhejne mein nakami hui tes goodbye. Check karein console ke liye detail error.`,
        );
      }
    } catch (error) {
      console.error("TesKhuda hafiz Error:", error);
      m.react("☢");
      return m.reply(
        `╔═══════════════════╗\n║  ⚠️ *ᴇʀʀᴏʀ*\n╚═══════════════════╝\n\n` +
        `> Koi error aa gaya hai waqt running tes: ${error.message}`,
      );
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
