// cr: Abdul MD
// premium/talkingphoto — ek file: metadata + code feature (gabungan se engine7/plugins/premium/talkingphoto.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "talkingphoto",
  "command": [
    "talkingphoto",
    "talkphoto"
  ],
  "category": "premium",
  "desc": "Change Photo ban gaya talking photo/video",
  "usage": ".talkingphoto <teks> | woman1|woman2|man1|man2 (reply Image)",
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
module.exports = __hm.plugin("premium/talkingphoto", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/talkingphoto.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const FormData = __hmDef(require("form-data"));
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e7.js"));
  
  const pluginConfig = {
    name: "talkingphoto",
    alias: ["talkphoto"],
    category: "premium",
    description: "Change Photo ban gaya talking photo/video",
    usage: ".talkingphoto <text> | woman1|woman2|man1|man2 (reply tasveer)",
    example: ".talkingphoto Main hoon Assistant AI | woman1",
    isPremium: true,
    cooldown: 60,
    energi: 3,
    isEnabled: true,
  };
  
  async function uploadToAlice(buffer, mimetype = "image/jpeg") {
    const form = new FormData();
    form.append("cdnFile", buffer, {
      filename: `talking-${Date.now()}.jpg`,
      contentType: mimetype,
    });
    const res = await axios.post("https://aliceecdn.vercel.app/upload", form, {
      headers: form.getHeaders(),
      timeout: 60000,
    });
    if (!res.data?.url) throw new Error("Upload tasveer nakaam");
    return res.data.url;
  }
  
  async function handler(m, { sock }) {
    const quoted = m.quoted;
    if (!/image\//i.test(String(quoted?.mimetype || m.mimetype || ""))) {
      return m.reply(`🖼️ Reply/bhejein tasveer phir istemal karein *${m.prefix}${m.command} text | woman1*.`);
    }
  
    let text = m.args?.join(" ").trim() || "";
    let voice = "woman1";
    const voiceMatch = text.match(/\|\s*(woman1|woman2|man1|man2)\s*$/i);
    if (voiceMatch) {
      voice = voiceMatch[1].toLowerCase();
      text = text.replace(/\|\s*(woman1|woman2|man1|man2)\s*$/i, "").trim();
    }
    if (!text) return m.reply("Text likhein jo hoga dibacakan.");
  
    const key = config.aquaApi?.freeRestApiKey || "";
    if (!key) return m.reply("❌ API key Aqua abhi nahi filled mein config.js (aquaApi.freeRestApiKey).");
  
    await m.react("🕕");
    try {
      const buffer = await quoted.download();
      const imageUrl = await uploadToAlice(buffer, quoted.mimetype);
      const res = await axios.get("https://free-restapi.biz.id/api/talkingphoto", {
        params: { url: imageUrl, text, voice, apikey: key },
        responseType: "arraybuffer",
        timeout: 180000,
      });
      const video = Buffer.from(res.data);
      if (!video.length) throw new Error("Video nateeja khali");
      await sock.sendMessage(m.chat, { video, mimetype: "video/mp4", caption: `✅ Talking Photo\n🎤 Awaz: ${voice}` }, { quoted: m });
      await m.react("✅");
    } catch (e) {
      console.error("[AQUA-TALKINGPHOTO]", e?.message || e);
      await m.react("❌").catch(() => {});
      return m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
