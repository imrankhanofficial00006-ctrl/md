// cr: Abdul MD
// canvas/tiktokchat — ek file: metadata + code feature (gabungan se engine3/plugins/canvas/tiktokchat.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "tiktokchat",
  "command": [
    "tiktokchat",
    "tiktok-chat",
    "ttchat"
  ],
  "category": "image",
  "desc": "banayein fake chat TikTok se avatar aap",
  "usage": ".tiktokchat username | Message (reply Image)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/canvas").split('\\').join('/')
module.exports = __hm.plugin("canvas/tiktokchat", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tiktokchat.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const FormData = __hmDef(require("form-data"));
  
  const pluginConfig = {
    name: "tiktokchat",
    alias: ["tiktok-chat", "ttchat"],
    category: "image",
    description: "Bana raha fake chat TikTok se avatar aap",
    usage: ".tiktokchat username | paigham (reply tasveer)",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 2,
    isEnabled: true,
  };
  
  async function handler(m, { sock, text }) {
    const isImage = m.isImage || (m.quoted && m.quoted.type === "imageMessage");
  
    if (!isImage || !text || !text.includes("|")) {
      let help = `💬 *TIKTOK CHAT CANVAS*\n\n`
      help += `Feature ye istemal hota hai ke liye bana raha desain chat Fake bergaya TikTok jo estetis!\n\n`
      help += `*Use karne ka tareeqa:*\n`
      help += `- Photo bhejein Profile (avatar) ke sath caption *${m.prefix}tiktokchat username | paigham aap*\n`
      help += `- Ya reply karein (reply) Profile Photo ke sath paigham *${m.prefix}tiktokchat username | paigham aap*\n\n`
      help += `*Misaal:* ${m.prefix}tiktokchat Abdul MD | Salam, din ye bright ya!`
      return m.reply(help);
    }
  
    await m.react("🕕");
  
    try {
      let [username, ...msgParts] = text.split("|");
      username = username.trim();
      const message = msgParts.join("|").trim();
  
      let buffer;
      if (m.quoted && m.quoted.isMedia) {
        buffer = await m.quoted.download();
      } else if (m.isMedia) {
        buffer = await m.download();
      }
  
      if (!buffer) {
        await m.react("❌");
        return m.reply(`Sorry, System nakaam download kar raha tasveer avatar jo aap dein.`);
      }
  
      const form = new FormData();
      form.append("username", username);
      form.append("text", message);
      form.append("avatar", buffer, { filename: "avatar.jpg", contentType: "image/jpeg" });
  
      const response = await axios.post("https://my.izuka-api.xyz/api/canvas/tiktok-chat", form, {
        headers: form.getHeaders(),
        responseType: "arraybuffer",
        timeout: 60000
      });
  
      await sock.sendMessage(m.chat, { image: Buffer.from(response.data) }, { quoted: m });
      await m.react("✅");
  
    } catch (error) { globalThis.__haimiyaCatch?.(error);
      console.error("[TIKTOKCHAT Plugin Error]", error);
      await m.react("❌");
      m.reply(`Sorry, nakaam bana raha canvas TikTok Chat baar ye. Koshish karein dobara kuch waqt.`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
