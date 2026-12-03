// cr: Abdul MD
// maker/fakecallandro — ek file: metadata + code feature (gabungan se engine8/plugins/maker/fakecallandro.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "fakecallandro",
  "command": [
    "fakecallandro",
    "fcallandro",
    "fcalla"
  ],
  "category": "maker",
  "desc": "banayein Image fake incoming call Android se Photo",
  "usage": ".fakecallandro <nama>|<durasi>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/fakecallandro", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fakecallandro.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const FormData = __hmDef(require("form-data"));
  const config = __hmDef(require("../../lib/ext/config.e8.js"));
  
  const pluginConfig = {
    name: "fakecallandro",
    alias: ["fcallandro", "fcalla"],
    category: "maker",
    description: "Bana raha tasveer fake incoming call Android se Photo",
    usage: ".fakecallandro <naam>|<durasi>",
    example: ".fakecallandro Budi Santoso|00:42 (reply/send karein ek Photo)",
    cooldown: 10,
    energi: 1,
    isEnabled: true,
  };
  
  const _K = "U1VQLTZhNzA2MDViYWIwYjRiOTdkNjI0";
  const API_KEY = Buffer.from(_K, "base64").toString("utf-8");
  
  function detectMime(buffer) {
    if (buffer.slice(0, 4).toString("hex") === "89504e47") return { mime: "image/png", ext: "png" };
    if (buffer.slice(0, 3).toString("hex") === "ffd8ff") return { mime: "image/jpeg", ext: "jpg" };
    if (buffer.slice(0, 4).toString("ascii") === "RIFF") return { mime: "image/webp", ext: "webp" };
    return { mime: "image/jpeg", ext: "jpg" };
  }
  
  async function uploadToKappa(buffer) {
    const { mime, ext } = detectMime(buffer);
    const form = new FormData();
    form.append("file", buffer, { filename: `fakecallandro.${ext}`, contentType: mime });
  
    const { data } = await axios.post("https://kappa.lol/api/upload", form, {
      headers: { ...form.getHeaders(), "User-Agent": "Mozilla/5.0" },
      timeout: 20000,
    });
  
    if (!data?.link) throw new Error(`Respon kappa.lol nahi ke mutabiq: ${JSON.stringify(data)}`);
    return data.link;
  }
  
  async function handler(m, { sock }) {
    const isImg = m.isImage || (m.isQuoted && m.quoted.isImage);
    if (!isImg) {
      return m.reply(
        `❌ Photo nahi mila!\n\n> Misaal:\n\`${m.prefix || "."}fakecallandro Budi Santoso|00:42\`\n(reply/bhejein ek Photo)`
      );
    }
  
    const text = (m.text || "").trim();
    if (!text) {
      return m.reply(
        `❌ Text khali!\n\n> Misaal:\n\`${m.prefix || "."}fakecallandro Budi Santoso|00:42\`\n(reply/bhejein ek Photo)`
      );
    }
  
    const [nama, durasi] = text.split("|").map((v) => v && v.trim());
    if (!nama || !durasi) {
      return m.reply(
        `❌ Format kam Complete! Naam ya Duration nahi Detected.\n\n> Misaal:\n\`${m.prefix || "."}fakecallandro Budi Santoso|00:42\``
      );
    }
  
    await m.react("⏳");
  
    try {
      const gambarNya = m.isQuoted ? await m.quoted.download() : await m.download();
      const imageUrl = await uploadToKappa(gambarNya);
  
      const { data } = await axios.get(
        "https://api.betabotz.eu.org/api/maker/canvas-fakeCallAndro",
        {
          params: { apikey: API_KEY, durasi, nama, url: imageUrl },
          headers: { Accept: "*/*" },
          responseType: "arraybuffer",
          timeout: 30000,
        }
      );
  
      const isImageResponse =
        data.length > 8 &&
        (data.slice(0, 4).toString("hex") === "89504e47" ||
          data.slice(0, 3).toString("hex") === "ffd8ff");
  
      if (!isImageResponse) {
        throw new Error(Buffer.from(data).toString("utf-8").slice(0, 300));
      }
  
      await sock.sendMessage(
        m.chat,
        { image: Buffer.from(data), caption: "✅ Kamyab bana raha fake call Android!" },
        { quoted: m }
      );
      await m.react("✅");
    } catch (err) {
      let apiError = err.message;
      if (err.response?.data) {
        apiError = Buffer.isBuffer(err.response.data)
          ? err.response.data.toString("utf-8").slice(0, 300)
          : JSON.stringify(err.response.data);
      }
      await m.react("❌");
      m.reply(`❌ Nakaam bana raha fake call Android!\n\n> Error: ${apiError}`);
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
