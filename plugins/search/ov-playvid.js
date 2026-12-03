// cr: Abdul MD
// talash/playvid — ek file: metadata + code feature (gabungan se engine3/plugins/talash/playvid.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "playvid",
  "command": [
    "playvid",
    "playvideo",
    "playmp4"
  ],
  "category": "search",
  "desc": "search karein aur play karein video se YouTube",
  "usage": ".playvid <query>",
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
  },
  "override": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/playvid", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/playvid.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const yts = __hmDef(require("yt-search"));
  const ytdl = __hmDef(require("../../lib/ext/src/scraper/ytdl.e3.js"));
  
  const pluginConfig = {
    name: "playvid",
    alias: ["playvideo", "playmp4"],
    category: "search",
    description: "Talash karein aur play karein video se YouTube",
    usage: ".playvid <query>",
    example: ".playvid windah basudara",
    cooldown: 15,
    energi: 2,
    isEnabled: true,
  };
  
  function formatViews(n) {
    if (!n) return "0";
    if (n >= 1e6) return (n / 1e6).toFixed(1) + "M";
    if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
    return n.toString();
  }
  
  async function getVideoDownloadUrl(url) {
    try {
      const { data } = await axios.get(
        `https://my.izuka-api.xyz/api/downloader/ytmp4?url=${encodeURIComponent(url)}`
      );
  
      if (data?.status && data?.result?.video_normal) {
        const videos = data.result.video_normal.filter(v => v.ext === "mp4");
        if (videos.length > 0) {
          videos.sort((a, b) => parseInt(b.quality) - parseInt(a.quality));
          if (videos[0] && videos[0].url) {
            return videos[0].url;
          }
        }
      }
    } catch (e) {
      console.error("[YTMP4 Izuka API Error]", e.message);
    }
  
    const fallback = await ytdl(url, "mp4");
    if (fallback?.status && fallback?.dl) {
      return fallback.dl;
    }
  
    throw new Error(fallback?.mess || "Failed hasil kar raha hai video download URL");
  }
  
  async function handler(m, { sock, text }) {
    const query = m.text?.trim();
    if (!query) {
      return m.reply(`Salam *${m.pushName}* 👋\n\nKe liye talash kar raha aur playing video se YouTube, meherbani kar ke istemal karein format:\n- \`${m.prefix}playvid <unwan video>\`\n\nMisaal:\n- \`${m.prefix}playvid windah basudara\``);
    }
  
    m.react("🕕");
  
    try {
      const search = await yts(query);
      if (!search.videos.length) throw new Error("Video nahi mila");
      const video = search.videos[0];
  
      let info = `Salam *${m.pushName}*, ye video jo aap talash karein:\n\n`;
      info += `📌 *Unwan:* ${video.title}\n`;
      info += `👤 *Channel:* ${video.author.name}\n`;
      info += `⏱️ *Duration:* ${video.duration.timestamp}\n`;
      info += `👀 *Views:* ${formatViews(video.views)}\n`;
      info += `📅 *Upload:* ${video.ago}\n\n`;
      info += `_⏳ Download ho raha hai video, meherbani kar ke thora intezar karein ya..._`;
  
      await sock.sendPreview(
        m.chat,
        {
          caption: video.url + "\n" + info,
          url: video.url,
          title: video.title,
          description: "YouTube Video",
          image: video.thumbnail,
          previewType: 1,
        },
        {
          quoted: m,
        },
      );
  
      const downloadUrl = await getVideoDownloadUrl(video.url);
  
      await sock.sendMedia(m.chat, downloadUrl, null, m, {
        type: "video",
      });
  
      m.react("✅");
    } catch (err) {
      console.error("[PlayVid]", err);
      m.react("❌");
      m.reply(
        `Sorry *${m.pushName}*, feature play karein videonya ho raha maujood hai kendala ya video wo bohot bada hai. Meherbani kar ke dobara koshish karein baad mein ya!`,
      );
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
