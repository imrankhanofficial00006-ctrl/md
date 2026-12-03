// cr: Abdul MD
// premium/gpt2image — ek file: metadata + code feature (gabungan se engine7/plugins/premium/gpt2image.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "gpt2image",
  "command": [
    "gpt2image",
    "gptimg2img",
    "image2image"
  ],
  "category": "premium",
  "desc": "Image-to-image use karta hai GPT2Image",
  "usage": ".gpt2image <prompt> (reply Image)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": true,
  "cooldown": 60,
  "energi": 3,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/premium").split('\\').join('/')
module.exports = __hm.plugin("premium/gpt2image", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/gpt2image.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const FormData = __hmDef(require("form-data"));
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e7.js"));
  
  const pluginConfig = {
    name: "gpt2image",
    alias: ["gptimg2img", "image2image"],
    category: "premium",
    description: "Image-to-image use karta hai GPT2Image",
    usage: ".gpt2image <prompt> (reply tasveer)",
    example: ".gpt2image change karein toh style anime",
    isPremium: true,
    cooldown: 60,
    energi: 3,
    isEnabled: true,
  };
  
  async function upload(buffer, mimetype) {
    const form = new FormData();
    form.append("cdnFile", buffer, { filename: `gpt2img-${Date.now()}.jpg`, contentType: mimetype || "image/jpeg" });
    const res = await axios.post("https://aliceecdn.vercel.app/upload", form, { headers: form.getHeaders(), timeout: 60000 });
    if (!res.data?.url) throw new Error("Upload nakaam");
    return res.data.url;
  }
  
  async function handler(m, { sock }) {
    if (!m.quoted || !/image\//i.test(String(m.quoted.mimetype || ""))) {
      return m.reply(`🖼️ Reply tasveer ke sath *${m.prefix}${m.command} prompt*.`);
    }
    const prompt = m.args?.join(" ").trim();
    if (!prompt) return m.reply("Daalein prompt.");
    const key = config.aquaApi?.freeRestApiKey || "";
    if (!key) return m.reply("❌ API key Aqua abhi nahi filled mein config.js (aquaApi.freeRestApiKey).");
  
    await m.react("🕕");
    try {
      const buffer = await m.quoted.download();
      const url = await upload(buffer, m.quoted.mimetype);
      const { data } = await axios.get("https://free-restapi.biz.id/api/gpt2image", {
        params: { url, prompt, apikey: key },
        timeout: 180000,
      });
      const imageUrl = data?.result?.url || data?.result?.image || data?.url || data?.image;
      if (!imageUrl) throw new Error("API nahi returning URL tasveer");
      await sock.sendMessage(m.chat, { image: { url: imageUrl }, caption: `✨ GPT2Image\nPrompt: ${prompt}` }, { quoted: m });
      await m.react("✅");
    } catch (e) {
      console.error("[AQUA-GPT2IMAGE]", e?.message || e);
      await m.react("❌").catch(() => {});
      return m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
