// cr: Abdul MD
// ai/kimi-vision — ek file: metadata + code feature (gabungan se engine7/plugins/ai/kimi-vision.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "kimi-vision",
  "command": [
    "kimi-vision",
    "kimivision",
    "kimi-v"
  ],
  "category": "ai",
  "desc": "Analisis Image use karta hai Kimi Vision",
  "usage": ".kimi-vision <pertanyaan> (reply Image)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 15,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/kimi-vision", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/kimi-vision.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const FormData = __hmDef(require("form-data"));
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e7.js"));
  
  const pluginConfig = {
    name: "kimi-vision",
    alias: ["kimivision", "kimi-v"],
    category: "ai",
    description: "Analisis tasveer use karta hai Kimi Vision",
    usage: ".kimi-vision <sawal> (reply tasveer)",
    example: ".kimi-vision explain karein ye Image",
    isPremium: false,
    cooldown: 15,
    energi: 2,
    isEnabled: true,
  };
  
  async function uploadToAlice(buffer, mimetype = "image/jpeg") {
    const form = new FormData();
    form.append("cdnFile", buffer, {
      filename: `kimi-${Date.now()}.jpg`,
      contentType: mimetype,
    });
    const res = await axios.post("https://aliceecdn.vercel.app/upload", form, {
      headers: form.getHeaders(),
      timeout: 60000,
    });
    if (!res.data?.url) throw new Error("Upload tasveer nakaam");
    return res.data.url;
  }
  
  async function handler(m) {
    const key = config.aquaApi?.freeRestApiKey || "";
    if (!key) return m.reply("❌ API key Aqua abhi nahi filled mein config.js (aquaApi.freeRestApiKey).");
  
    const quoted = m.quoted;
    const isImage = /image\//i.test(String(quoted?.mimetype || m.mimetype || ""));
    let imageUrl = "";
    let prompt = m.args?.join(" ").trim() || "explain karein ye Image";
  
    try {
      if (isImage) {
        const buffer = await quoted.download();
        imageUrl = await uploadToAlice(buffer, quoted.mimetype);
      } else {
        const match = prompt.match(/https?:\/\/\S+/i);
        if (match) {
          imageUrl = match[0];
          prompt = prompt.replace(match[0], "").trim() || "explain karein ye Image";
        }
      }
  
      if (!imageUrl) {
        return m.reply(`🖼️ Reply/bhejein tasveer ke sath caption *${m.prefix}${m.command} sawal* ya dein URL tasveer.`);
      }
  
      await m.react("🕕");
      const { data } = await axios.get("https://free-restapi.biz.id/api/kimi-vision", {
        params: { url: imageUrl, prompt, apikey: key },
        timeout: 60000,
      });
      const result = data?.result || data?.data?.result;
      if (!result) throw new Error("API Kimi Vision nakaam");
  
      await m.react("✅");
      return m.reply(String(result).slice(0, 12000));
    } catch (e) {
      console.error("[AQUA-KIMI-VISION]", e?.message || e);
      await m.react("❌").catch(() => {});
      return m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
