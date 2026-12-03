// cr: Abdul MD
// canvas/musiccard — ek file: metadata + code feature (gabungan se engine3/plugins/canvas/musiccard.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "musiccard",
  "command": [
    "musiccard",
    "mcard",
    "spotifycard"
  ],
  "category": "image",
  "desc": "banayein Card Music (music card) awesome se Image jo sent.",
  "usage": ".musiccard <judul>|<nama artis>",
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
module.exports = __hm.plugin("canvas/musiccard", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/musiccard.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { downloadMediaMessage, getContentType } = require("../../lib/ext/src/lib/baileys.js");
  const { ImageUploadService } = require("node-upload-images");
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: "musiccard",
    alias: ["mcard", "spotifycard"],
    category: "maker",
    description: "Bana raha Card Music (music card) awesome se tasveer jo bheja gaya.",
    usage: ".musiccard <unwan>|<naam artis>",
    example: ".musiccard Rewrite The Stars|James Arthur",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 2,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const text = m.text?.trim();
  
    let mediaBuffer = null;
    let mimetype = null;
  
    if (m.quoted?.message) {
      const type = getContentType(m.quoted.message);
      if (type !== "imageMessage") {
        return m.reply("❌ *Waduh, wo nahi Image!*\n\nAapko zaroori hai me-reply (reply kar raha hai) Message berupa *Image* ke sath format `.musiccard <unwan>|<naam>`.\n\nExample: \nImage par reply karein temanmu, phir type karein: `.musiccard Perfect|Ed Sheeran`");
      }
      try {
        mediaBuffer = await downloadMediaMessage(
          { key: m.quoted.key, message: m.quoted.message },
          "buffer",
          {}
        );
        mimetype = m.quoted.message[type]?.mimetype;
      } catch (e) { globalThis.__haimiyaCatch?.(e);
        return m.reply("😔 *Nakaam downloading tasveer.* Koshish karein bhejein repeat gambarnya ya.");
      }
    } else if (m.message) {
      const type = getContentType(m.message);
      if (type !== "imageMessage") {
        return m.reply("❌ *Waduh, gambarnya kahan ye?*\n\nAapko zaroori hai send kar raha hai ek Image caption ke sath (Text pelengkap) `.musiccard <unwan>|<naam>` ya reply Image jo pehle se maujood hai.\n\nExample: \nSend karein Image caption ke sath: `.musiccard Perfect|Ed Sheeran`");
      }
      try {
        mediaBuffer = await downloadMediaMessage(
          { key: m.key, message: m.message },
          "buffer",
          {}
        );
        mimetype = m.message[type]?.mimetype;
      } catch (e) { globalThis.__haimiyaCatch?.(e);
        return m.reply("😔 *Nakaam downloading tasveer.* Koshish karein bhejein repeat gambarnya ya.");
      }
    }
  
    if (!mediaBuffer) {
      return m.reply("❌ *Tasveer nahi Detected!* Make sure karein aap bhej raha tasveer ke sath sahi.");
    }
  
    if (!text) {
      return m.reply("❌ *Title Song aur Artist abhi fill nahi hua!*\n\nFormat penulisan sahi wala hai: `.musiccard <unwan>|<naam>`\nPisahkan Title aur Name Artist ke sath simbol pita ( | ).");
    }
  
    let judul = text;
    let nama = "Unknown Artist";
  
    if (text.includes("|")) {
      const parts = text.split("|");
      judul = parts[0].trim();
      nama = parts[1].trim() || m.pushName;
    }
  
    await m.react("🕕");
  
    try {
  
      const service = new ImageUploadService("pixhost.to");
      const uploadResult = await service.uploadFromBinary(mediaBuffer, "img.jpg");
  
      if (!uploadResult || !uploadResult.directLink) {
        await m.react("❌");
        return m.reply("⚠️ *Nakaam uploading tasveer!* Make sure karein Size gambarnya nahi bohot bada hai aur koshish karein dobara ya.");
      }
  
      const apiUrl = `https://api.nexray.eu.cc/canvas/musiccard?judul=${encodeURIComponent(judul)}&nama=${encodeURIComponent(nama)}&image_url=${encodeURIComponent(uploadResult.directLink)}`;
  
      const res = await axios.get(apiUrl, {
        responseType: "arraybuffer",
        timeout: 30000
      });
  
      if (res.headers["content-type"] && !res.headers["content-type"].includes("image")) {
        await m.react("❌");
        return m.reply("⚠️ *Nakaam bana raha Music Card.* Server merespon ke sath format jo ghalat.");
      }
  
      const cardBuffer = Buffer.from(res.data);
  
      await sock.sendMessage(m.chat, {
        image: cardBuffer,
        caption: `✨ *MUSIC CARD Kamyab Banaya gaya!* ✨\n\n🎧 *Unwan*: ${judul}\n🎤 *Artist*: ${nama}\n\nAwesome bohot na hasilnya? Pamerin ke dost-temanmu chalein! 🚀`
      }, { quoted: m });
  
      await m.react("✅");
  
    } catch (err) { globalThis.__haimiyaCatch?.(err);
      console.error("[Music Card]", err.message);
      await m.react("☢");
      m.reply("😔 *Occurred Issue mein System hum.* \n\nSystem Failed contacting server Creator Card. Meherbani kar ke try karein kuch waqt dobara ya.");
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
