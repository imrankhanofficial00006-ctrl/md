// cr: Abdul MD
// fun/sertifikat2 — ek file: metadata + code feature (gabungan se engine8/plugins/fun/sertifikat2.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "sertifikat2",
  "command": [
    "sertifikat2",
    "sertif2",
    "sertifikattolol2",
    "sertolol2"
  ],
  "category": "fun",
  "desc": "Generate certificate tolol ke sath Name kustom",
  "usage": ".sertifikat2 <nama>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/sertifikat2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/sertifikat2.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  
  const axios = __hmDef(require("axios"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  
  const config = {
    name: "sertifikat2",
    alias: ["sertif2", "sertifikattolol2", "sertolol2"],
    category: "fun",
    description: "Generate certificate tolol ke sath naam kustom",
    usage: ".sertifikat2 <naam>",
    example: ".sertifikat2 Budi Santoso",
    cooldown: 5,
    energi: 1,
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    isEnabled: true,
  };
  
  const API = "https://api-xemoz-official.my.id/api/maker/sertifikat-tolol.php";
  
  async function fetchSertifikat(text) {
    const { data } = await axios.get(API, {
      params: { text },
      timeout: 20000,
    });
  
    if (!data?.result?.image) throw new Error("Nakaam generate certificate.");
  
    const base64 = data.result.image.replace(/^data:image\/\w+;base64,/, "");
    const mimetype = data.result.mimetype || "image/jpeg";
  
    return { base64, mimetype };
  }
  
  async function handler(m, { sock }) {
    const text = (m.text || m.fullArgs || "").trim();
  
    if (!text) {
      return m.reply(
        `╭─ 📜 *CERTIFICATE TOLOL*\n` +
        `│· Usage  : \`${m.prefix}sertifikat2 <naam>\`\n` +
        `│· Example : \`${m.prefix}sertifikat2 Budi Santoso\`\n` +
        `╰───────────────────────────`,
      );
    }
  
    await m.react("⏳");
  
    try {
      const { base64, mimetype } = await fetchSertifikat(text);
      const buffer = Buffer.from(base64, "base64");
  
      await sock.sendMessage(
        m.chat,
        {
          image: buffer,
          mimetype,
          caption: `📜 *Certificate Tolol*\n> ${text}`,
        },
        { quoted: m },
      );
  
      await m.react("✅");
  
    } catch (e) {
      console.error("[sertifikat2]", e.message);
      await m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => config });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
