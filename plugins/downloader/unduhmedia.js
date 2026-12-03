// cr: Abdul MD
// download/unduhmedia — ek file: metadata + code feature (gabungan se engine8/plugins/download/unduhmedia.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "unduhmedia",
  "command": [
    "unduhmedia",
    "udm"
  ],
  "category": "downloader",
  "desc": "Download media TikTok, Instagram, Threads, Spotify, X, Pinterest, Facebook, SoundCloud",
  "usage": ".unduhmedia <url>",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/download").split('\\').join('/')
module.exports = __hm.plugin("download/unduhmedia", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/unduhmedia.js'
  const __hmExports = {};
  const { unduhmedia } = require("../../lib/ext/src/scraper/unduhmedia.js");
  
  const pluginConfig = {
    name: "unduhmedia",
    alias: ["udm"],
    category: "downloader",
    description: "Download media TikTok, Instagram, Threads, Spotify, X, Pinterest, Facebook, SoundCloud",
    usage: ".unduhmedia <url>",
    example: ".unduhmedia https://www.tiktok.com/@user/video/123",
    cooldown: 15,
    energi: 2,
    isEnabled: true,
  };
  
  const MAX_MEDIA = 10;
  
  async function handler(m, { sock }) {
    const url = (m.text || "").trim().split(/\s+/)[0];
    if (!url)
      return m.reply(`Misaal: ${m.prefix}unduhmedia https://www.tiktok.com/@user/video/123`);
    if (!/^https?:\/\//i.test(url)) return m.reply("❌ Link daalein jo valid");
  
    m.react("🕕");
  
    try {
      const r = await unduhmedia(url);
      if (!r.status) {
        m.react("❌");
        return m.reply(r.error);
      }
  
      const files = r.media.filter((x) => x.download_url && x.type !== "thumbnail");
      if (!files.length) {
        m.react("❌");
        return m.reply("Nahi maujood hai media jo sakta hai downloaded se link ye.");
      }
  
      const caption = [
        `*${r.kind || r.platform}*`,
        r.author ? `👤 ${r.author}` : null,
        r.text ? `📝 ${r.text.slice(0, 500)}` : null,
      ]
        .filter(Boolean)
        .join("\n");
  
      const list = files.slice(0, MAX_MEDIA);
      const hasCover = list.some((x) => x.type !== "image");
      let first = true;
  
      for (const f of list) {
        if (f.type === "image" && f.label === "Cover" && hasCover) continue;
        const opts = { type: f.type };
        if (f.type === "audio") {
          opts.mimetype = "audio/mpeg";
          opts.ptt = false;
          opts.fileName = r.platform + ".mp3";
        }
        await sock.sendMedia(m.chat, f.download_url, first ? caption : null, m, opts);
        first = false;
      }
  
      if (files.length > MAX_MEDIA)
        await m.reply(`Sirf ${MAX_MEDIA} se ${files.length} media jo bheja gaya.`);
  
      m.react("✅");
    } catch (err) {
      console.error("[UNDUHMEDIA]", err);
      m.react("❌");
      m.reply("Nakaam download kar raha media.");
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
