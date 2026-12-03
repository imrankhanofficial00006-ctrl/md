// cr: Abdul MD
// download/threaddl — ek file: metadata + code feature (gabungan se engine3/plugins/download/threaddl.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "threaddl",
  "command": [
    "threaddl",
    "tdl",
    "threads",
    "threadsdl"
  ],
  "category": "downloader",
  "desc": "Download Photo aur video se postingan Threads baghair repot!",
  "usage": ".tdl <url>",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/download").split('\\').join('/')
module.exports = __hm.plugin("download/threaddl", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/threaddl.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const he = __hmDef(require("he"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const BASE_URL = "https://workers-playground-cool-wood-c008.accoutydusra.workers.dev";
  
  function cleanText(text) {
    return he.decode(String(text || "")).replace(/\r/g, "").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  }
  
  function uniqueByUrl(list = []) {
    const seen = new Set();
    const result = [];
    for (const item of list) {
      if (!item?.url || seen.has(item.url)) continue;
      seen.add(item.url);
      result.push(item);
    }
    return result;
  }
  
  function normalizeResult(data = {}) {
    const result = [];
    
    const videoQualities = uniqueByUrl(data.video?.qualities || []);
    for (const item of videoQualities) {
      result.push({
        Type: "video",
        Quality: item.quality || null,
        Result_url: item.url
      });
    }
    
    const images = uniqueByUrl(data.images?.urls || []);
    for (const item of images) {
      result.push({
        Type: "image",
        Result_url: item.url
      });
    }
    
    return result;
  }
  
  const pluginConfig = {
    name: "threaddl",
    alias: ["tdl", "threads", "threadsdl"],
    category: "downloader",
    description: "Download Photo aur video se postingan Threads baghair repot!",
    usage: ".tdl <url>",
    example: ".tdl https://www.threads.net/@xxx/post/xxx",
    cooldown: 10,
    energi: 1,
    isEnabled: true
  };
  
  async function handler(m, { sock }) {
    const url = m.text?.trim();
    
    if (!url || !/threads/i.test(url)) {
      return m.reply("❌ *Waduh, Link Threads- kahan ye?*\n\nAapko zaroori hai entering Link (link) se postingan Threads jo chahte hain downloaded. Make sure karein linknya sahi ya! \n\nExample: `.tdl https://www.threads.net/@zuck/post/xxx`");
    }
  
    await m.react("🕕");
  
    try {
      const res = await axios.get(BASE_URL, {
        timeout: 60000,
        validateStatus: () => true,
        params: { url: url, action: "info" },
        headers: {
          "sec-ch-ua-platform": `"Android"`,
          "user-agent": "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36",
          "accept": "application/json",
          "sec-ch-ua": `"Google Chrome";v="147", "Not.A/Brand";v="8", "Chromium";v="147"`,
          "content-type": "application/json",
          "sec-ch-ua-mobile": "?1",
          "origin": "https://threadsvid.com",
          "sec-fetch-site": "cross-site",
          "sec-fetch-mode": "cors",
          "sec-fetch-dest": "empty",
          "referer": "https://threadsvid.com/",
          "accept-language": "id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7",
          "priority": "u=1, i"
        }
      });
  
      const data = res.data || {};
      const info = data.data || {};
      const result = normalizeResult(info);
  
      if (res.status >= 300 || data.success !== true || result.length === 0) {
        await m.react("❌");
        return m.reply(`⚠️ *Aduh, nakaam fetch kar raha hai data se Threads!*\n\nShayad postingan ye bersifat privat, ho chuka delete kiya gaya, ya link jo aap dein kam exact.\n\nReason System: ${data.message || data.error || "Nahi known"}`);
      }
  
      const captionText = `✨ *THREADS DOWNLOADER* ✨
 
 Salam! Ye nateeja unduhan Threads jo aap request karein:
 
 👤 *Creator*: ${info.author || "Unknown"}
  📝 *Text Postingan*: ${cleanText(info.title) || cleanText(info.description) || "Maujood nahi hai Description."}
 📊 *Amount File Media*: ${result.length} file
 
 *Umeed hai faidemand ya!* Mat bhool gaya mampir dobara agar chahte hain download jo doosra. 🚀`;
  
      const mediaList = [];
      for (const item of result) {
        if (item.Type === "image") {
          mediaList.push({ image: { url: item.Result_url } });
        } else if (item.Type === "video") {
          mediaList.push({ video: { url: item.Result_url } });
        }
      }
  
      if (mediaList.length > 1) {
        await sock.sendMessage(m.chat, { text: captionText }, { quoted: m });
        await sock.sendMessage(m.chat, { albumMessage: mediaList }, { quoted: m });
      } else if (mediaList.length === 1) {
        const media = mediaList[0];
        media.caption = captionText;
        await sock.sendMessage(m.chat, media, { quoted: m });
      }
  
      await m.react("✅");
  
    } catch (err) {
      console.error("[ThreadsDL]", err.message);
      await m.react("☢");
      m.reply("😔 *Lagta hai maujood hai Issue mein sistemku.* \n\nError aa gaya hai fatal waqt trying processing link Threads wo. Meherbani kar ke thori der baad dobara try karein ya!");
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
