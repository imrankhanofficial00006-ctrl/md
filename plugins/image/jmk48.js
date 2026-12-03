// cr: Abdul MD
// canvas/jmk48 — ek file: metadata + code feature (gabungan se engine3/plugins/canvas/jmk48.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "jmk48",
  "command": [
    "jmk48"
  ],
  "category": "image",
  "desc": "Banayein gambarmu toh member JMK48",
  "usage": ".jmk48 (reply/send karein Photo)",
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
module.exports = __hm.plugin("canvas/jmk48", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/jmk48.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { createCanvas, loadImage } = require("@napi-rs/canvas");
  const { downloadMediaMessage, getContentType } = require("../../lib/ext/src/lib/baileys.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: "jmk48",
    alias: [],
    category: "image",
    description: "Banayein gambarmu toh member JMK48",
    usage: ".jmk48 (reply/bhejein Photo)",
    example: ".jmk48",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 2,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    let media = null;
    const msgObj = m.quoted?.message ? m.quoted : m;
    const type = getContentType(msgObj.message);
  
    if (!type || type !== "imageMessage") {
      return m.reply(`⚠️ Meherbani kar ke bhejein ya reply Profile Photo ke sath command \`${m.prefix}${m.command}\``);
    }
  
    await m.react("🕕");
    
    try {
      media = await downloadMediaMessage(msgObj, "buffer", {});
      if (!media) throw new Error("Nakaam read karta hai media");
  
      const frameURL = "https://raw.githubusercontent.com/kayzzaoshi-code/Uploader/main/file_1772230335511.png";
      const frameBuffer = await axios.get(frameURL, { responseType: "arraybuffer" }).then(r => r.data);
  
      const userImg = await loadImage(media);
      const frameImg = await loadImage(Buffer.from(frameBuffer));
  
      const canvas = createCanvas(frameImg.width, frameImg.height);
      const ctx = canvas.getContext("2d");
  
      const centerX = canvas.width / 2;
      const centerY = Math.round(canvas.height * 0.5);
      const radius = Math.round(canvas.width * 0.4);
  
      ctx.save();
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      
      // Sesuaikan Position agar ratio Photo nahi hai 1:1, cut ke middle
      const minSide = Math.min(userImg.width, userImg.height);
      const cropX = (userImg.width - minSide) / 2;
      const cropY = (userImg.height - minSide) / 2;
      
      ctx.drawImage(userImg, cropX, cropY, minSide, minSide, centerX - radius, centerY - radius, radius * 2, radius * 2);
      ctx.restore();
  
      ctx.drawImage(frameImg, 0, 0, canvas.width, canvas.height);
  
      const buffer = await canvas.encode("png");
      await sock.sendMessage(m.chat, { image: buffer, caption: "🎤 *JMK48 Member*" }, { quoted: m });
      await m.react("✅");
  
    } catch (err) { globalThis.__haimiyaCatch?.(err);
      await m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
