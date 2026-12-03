// cr: Abdul MD
// premium/age-detection — ek file: metadata + code feature (gabungan se engine7/plugins/premium/age-detection.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "age-detection",
  "command": [
    "age-detection",
    "detectage",
    "age-detect"
  ],
  "category": "premium",
  "desc": "Deteksi perkiraan Age se Photo",
  "usage": ".age-detection (reply Image)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": true,
  "cooldown": 30,
  "energi": 3,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/premium").split('\\').join('/')
module.exports = __hm.plugin("premium/age-detection", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/age-detection.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const FormData = __hmDef(require("form-data"));
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e7.js"));
  
  const pluginConfig = {
    name: "age-detection",
    alias: ["detectage", "age-detect"],
    category: "premium",
    description: "Deteksi perkiraan Age se Photo",
    usage: ".age-detection (reply tasveer)",
    example: ".age-detection",
    isPremium: true,
    cooldown: 30,
    energi: 3,
    isEnabled: true,
  };
  
  async function upload(buffer, mimetype) {
    const form = new FormData();
    form.append("cdnFile", buffer, { filename: `age-${Date.now()}.jpg`, contentType: mimetype || "image/jpeg" });
    const res = await axios.post("https://aliceecdn.vercel.app/upload", form, { headers: form.getHeaders(), timeout: 60000 });
    if (!res.data?.url) throw new Error("Upload nakaam");
    return res.data.url;
  }
  
  async function handler(m) {
    if (!m.quoted || !/image\//i.test(String(m.quoted.mimetype || ""))) return m.reply(`Reply Photo phir istemal karein *${m.prefix}${m.command}*.`);
    const key = config.aquaApi?.freeRestApiKey || "";
    if (!key) return m.reply("❌ API key Aqua abhi nahi filled mein config.js (aquaApi.freeRestApiKey).");
  
    await m.react("🕕");
    try {
      const buffer = await m.quoted.download();
      const url = await upload(buffer, m.quoted.mimetype);
      const { data } = await axios.get("https://free-restapi.biz.id/api/age-detection", { params: { url, apikey: key }, timeout: 60000 });
      const age = data?.result?.age ?? data?.data?.result?.age;
      if (age == null) throw new Error("Age nahi mila");
      await m.react("✅");
      return m.reply(`👤 *Nateeja Deteksi Age*\n\n📸 Perkiraan Age: *${age} saal*`);
    } catch (e) {
      console.error("[AQUA-AGE]", e?.message || e);
      await m.react("❌").catch(() => {});
      return m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
