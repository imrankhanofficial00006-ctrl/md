// cr: Abdul MD
// owner/colongpp — ek file: metadata + code feature (gabungan se engine3/plugins/owner/colongpp.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "colongpp",
  "command": [
    "colongpp",
    "stealpp",
    "malingpp",
    "ambilpp"
  ],
  "category": "owner",
  "desc": "Lein & use karein Photo Profile target ke taur par PP bot",
  "usage": ".colongpp (reply Message target)",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/colongpp", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/colongpp.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const _canvas = __hmNs(require("@napi-rs/canvas"));
  const axios = __hmDef(require("axios"));
  
  
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
    name: "colongpp",
    alias: ["stealpp", "malingpp", "ambilpp"],
    category: "owner",
    description: "Lein & istemal karein Photo Profile target ke taur par PP bot",
    usage: ".colongpp (reply paigham target)",
    example: ".colongpp",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 0,
    isEnabled: true,
  };
  const FALLBACK_PP = "https://telegra.ph/file/1ecdb5a0aee62ef17d7fc.jpg";
  const PP_SIZE = 640;
  async function resizeForPP(buffer) {
    const { createCanvas, loadImage } = _canvas;
    const img = await loadImage(buffer);
    const canvas = createCanvas(PP_SIZE, PP_SIZE);
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, PP_SIZE, PP_SIZE);
    return canvas.toBuffer("image/jpeg");
  }
  async function handler(m, { sock }) {
    const targetJid = m.quoted?.sender || m.mentions?.[0];
    console.log(targetJid);
    if (!targetJid) {
      return m.reply(
        `🕵️ *ᴄᴏʟᴏɴɢ ᴘᴘ*\n\n` +
          `> Paigham ko reply karein koi shakhs ke liye stealing PP-\n\n` +
          `*ᴄᴀʀᴀ:*\n` +
          `> Paigham ko reply karein target → \`${m.prefix}colongpp\``,
      );
    }
    await m.react("🕵️");
    try {
      let ppBuffer;
      let source = "Profile";
      try {
        const ppUrl = await sock.profilePictureUrl(targetJid, "image");
        const res = await axios.get(ppUrl, {
          responseType: "arraybuffer",
          timeout: 15000,
        });
        ppBuffer = Buffer.from(res.data);
      } catch {
        const res = await axios.get(FALLBACK_PP, {
          responseType: "arraybuffer",
          timeout: 15000,
        });
        ppBuffer = Buffer.from(res.data);
        source = "default (target ke paas nahi hai PP)";
      }
      const processed = await resizeForPP(ppBuffer);
      const botJid = sock.user?.id;
      await sock.updateProfilePicture(botJid, processed);
      const targetNumber = targetJid.split("@")[0];
      await m.react("✅");
      return m.reply(
        `✅ *ᴘᴘ ʙᴇʀʜᴀsɪʟ ᴅɪᴄᴏʟᴏɴɢ!*\n\n` +
          `> 🎯 Target: @${targetNumber}\n` +
          `> 📸 Source: ${source}`,
        { mentions: [targetJid] },
      );
    } catch (err) {
      console.error("[ColongPP] Error:", err.message);
      await m.react("☢");
      return m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
