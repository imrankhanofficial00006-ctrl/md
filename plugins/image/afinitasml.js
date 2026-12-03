// cr: Abdul MD
// canvas/afinitasml — ek file: metadata + code feature (gabungan se engine3/plugins/canvas/afinitasml.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "afinitasml",
  "command": [
    "afinitasml",
    "afinitas",
    "mlafinitas"
  ],
  "category": "image",
  "desc": "Banayein card afinitas ML se fotomu",
  "usage": ".afinitasml (reply/send karein Photo) [bgNum]",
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
module.exports = __hm.plugin("canvas/afinitasml", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/afinitasml.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { createCanvas, loadImage } = require("@napi-rs/canvas");
  const { downloadMediaMessage, getContentType } = require("../../lib/ext/src/lib/baileys.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: "afinitasml",
    alias: ["afinitas", "mlafinitas"],
    category: "image",
    description: "Banayein card afinitas ML se fotomu",
    usage: ".afinitasml (reply/bhejein Photo) [bgNum]",
    example: ".afinitasml 2",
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
      return m.reply(`⚠️ Meherbani kar ke bhejein ya reply Photo ke sath command \`${m.prefix}${m.command}\``);
    }
    
    await m.react("🕕");
    
    try {
      media = await downloadMediaMessage(msgObj, "buffer", {});
      if (!media) throw new Error("Nakaam read karta hai media");
  
      const bgNum = m.text?.trim() || "";
  
      const backgrounds = [
        "https://raw.githubusercontent.com/kayzzaoshi-code/Uploader/main/file_1772225640136.png",
        "https://raw.githubusercontent.com/kayzzaoshi-code/Uploader/main/file_1772225645439.png",
        "https://raw.githubusercontent.com/kayzzaoshi-code/Uploader/main/file_1772225653904.png",
        "https://raw.githubusercontent.com/kayzzaoshi-code/Uploader/main/file_1772225659927.png",
        "https://raw.githubusercontent.com/kayzzaoshi-code/Uploader/main/file_1772225664898.png",
        "https://raw.githubusercontent.com/kayzzaoshi-code/Uploader/main/file_1772225669507.png"
      ];
  
      let index = Math.floor(Math.random() * backgrounds.length);
      if (bgNum) {
        const n = parseInt(bgNum);
        if (!isNaN(n) && n >= 1 && n <= backgrounds.length) {
          index = n - 1;
        }
      }
  
      const [bgBuffer, avatarBorderBuffer] = await Promise.all([
        axios.get(backgrounds[index], { responseType: "arraybuffer" }).then(r => r.data),
        axios.get("https://c.termai.cc/i128/BOc3D5a.png", { responseType: "arraybuffer" }).then(r => r.data)
      ]);
  
      const userImage = await loadImage(media);
      const bg = await loadImage(Buffer.from(bgBuffer));
      const avatarBorder = await loadImage(Buffer.from(avatarBorderBuffer));
  
      const canvas = createCanvas(bg.width, bg.height);
      const ctx = canvas.getContext("2d");
  
      ctx.drawImage(bg, 0, 0, canvas.width, canvas.height);
  
      const frame = { x: 444, y: 847, w: 205, h: 205 };
      const avatarSize = 300;
  
      const avatarX = frame.x + (frame.w - avatarSize) / 2;
      const avatarY = frame.y + (frame.h - avatarSize) / 2;
  
      const minSide = Math.min(userImage.width, userImage.height);
      const cropX = (userImage.width - minSide) / 2;
      const cropY = (userImage.height - minSide) / 2;
  
      ctx.drawImage(
        userImage,
        cropX,
        cropY,
        minSide,
        minSide,
        avatarX,
        avatarY,
        avatarSize,
        avatarSize
      );
  
      const pad = 55;
      ctx.drawImage(
        avatarBorder,
        avatarX - pad,
        avatarY - pad,
        avatarSize + pad * 2,
        avatarSize + pad * 2
      );
  
      const buffer = await canvas.encode("png");
      await sock.sendMessage(m.chat, { image: buffer, caption: "📱 *Afinitas ML*" }, { quoted: m });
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
