// cr: Abdul MD
// maker/duarviral — ek file: metadata + code feature (gabungan se engine8/plugins/maker/duarviral.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "duarviral",
  "command": [
    "duarviral",
    "duar",
    "viralduar"
  ],
  "category": "maker",
  "desc": "Banayein Image Duar Viral se Photo (background automatic deleted) via API Cloud",
  "usage": ".duarviral (send karein Photo, reply Photo, ya link Image)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 15,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/duarviral", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/duarviral.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const { uploadImage } = require("../../lib/ext/src/lib/haimiya-uploader.e8.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  
  const pluginConfig = {
    name: "duarviral",
    alias: ["duar", "viralduar"],
    category: "maker",
    description: "Banayein tasveer Duar Viral se Photo (background automatic delete kiya gaya) via API Cloud",
    usage: ".duarviral (bhejein Photo, reply Photo, ya link tasveer)",
    example: ".duarviral",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 15,
    energi: 2,
    isEnabled: true,
  };
  
  const API_URL = "https://api-cloud.my.id/maker/duarviral";
  
  // "nateeja" shaped data URI base64 (data:image/jpeg;base64,...), jaga-jaga bhi accept link normal
  async function resultToBuffer(raw) {
    if (typeof raw !== "string" || !raw) throw new Error("Format Response API nahi recognized");
  
    const dataUri = raw.match(/^data:image\/[\w.+-]+;base64,(.+)$/s);
    if (dataUri) return Buffer.from(dataUri[1], "base64");
  
    if (/^https?:\/\//i.test(raw)) {
      const dl = await axios.get(raw, { responseType: "arraybuffer", timeout: 60000 });
      return Buffer.from(dl.data);
    }
    throw new Error("Format Response API nahi recognized");
  }
  
  async function handler(m, { sock }) {
    const input = String(m.text || "").trim();
    const quotedText = (m.quoted && (m.quoted.text || m.quoted.body || m.quoted.caption)) || "";
    const linkMatch = (input + " " + quotedText).match(/https?:\/\/\S+/i);
    const hasImage = m.isImage || (m.quoted && (m.quoted.isImage || m.quoted.type === "imageMessage"));
  
    if (!linkMatch && !hasImage) {
      return m.reply(
        `*ᴅᴜᴀʀ ᴠɪʀᴀʟ*\n\n` +
          `> Photo bhejein ke sath caption, reply Photo, ya likhein link tasveer\n\n` +
          `\`${m.prefix}${m.command}\`\n` +
          `\`${m.prefix}${m.command} https://link-gambar.jpg\``
      );
    }
  
    m.react("🕕");
  
    try {
      let imageUrl;
      if (linkMatch) {
        imageUrl = linkMatch[0];
      } else {
        const target = m.isImage ? m : m.quoted;
        const buffer = await target.download();
        if (!buffer || !buffer.length) {
          m.react("❌");
          return m.reply("Nakaam download kar raha tasveer.");
        }
        imageUrl = await uploadImage(buffer, `duarviral_${Date.now()}.jpg`);
      }
  
      const res = await axios.get(API_URL, {
        params: { url: imageUrl },
        timeout: 120000,
        maxContentLength: Infinity,
        validateStatus: () => true,
      });
  
      const data = res.data;
      if (res.status !== 200 || !data || data.status !== true) {
        const err = new Error((data && data.error) || `HTTP ${res.status}`);
        err.httpStatus = res.status;
        throw err;
      }
  
      const image = await resultToBuffer(data.result);
      await sock.sendMessage(
        m.chat,
        { image, caption: `*ᴅᴜᴀʀ ᴠɪʀᴀʟ*${data.backgroundRemoved ? "\n\n> Background Success! Delete ho gaya" : ""}` },
        { quoted: m }
      );
      m.react("✅");
    } catch (error) {
      m.react("☢");
      console.log("[duarviral error]", error.message);
  
      if (error.httpStatus === 400) return m.reply(`Input ghalat hai: ${error.message}`);
      if (error.httpStatus === 429) return m.reply("Layanan ho raha bhara hua ya kena limit. Baad mein dobara koshish karein.");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
