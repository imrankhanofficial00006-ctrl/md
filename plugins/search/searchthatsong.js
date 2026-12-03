// cr: Abdul MD
// talash/searchthatsong — ek file: metadata + code feature (gabungan se engine3/plugins/talash/searchthatsong.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "searchthatsong",
  "command": [
    "searchthatsong",
    "sts",
    "carilagu"
  ],
  "category": "search",
  "desc": "search karein detail ek Music se Lyrics ya piece Word",
  "usage": ".searchthatsong <potongan lirik>",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/searchthatsong", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/searchthatsong.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const http = __hmDef(require("http"));
  const https = __hmDef(require("https"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
    name: "searchthatsong",
    alias: ["sts", "carilagu"],
    category: "search",
    description: "Talash kar raha detail ek gana se Lyrics ya piece Word",
    usage: ".searchthatsong <potongan lirik>",
    example: ".searchthatsong ku rona membayangkan",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  const _BASE = "https://searchthatsong.com";
  const _UA = "Mozilla/5.0 (Linux; Android 10; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36 VyrSTS/1.0";
  
  function _vyrRequest(method, url, body, headers = {}) {
    return new Promise((resolve, reject) => {
      const parsed = new URL(url);
      const isHttps = parsed.protocol === "https:";
      const lib = isHttps ? https : http;
      const payload = body ? JSON.stringify(body) : null;
      const options = {
        hostname: parsed.hostname,
        port: parsed.port || (isHttps ? 443 : 80),
        path: parsed.pathname + parsed.search,
        method,
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json, text/plain, */*",
          "User-Agent": _UA,
          "Accept-Language": "id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7",
          "Cache-Control": "no-cache",
          "Pragma": "no-cache",
          ...(payload ? { "Content-Length": Buffer.byteLength(payload) } : {}),
          ...headers,
        },
      };
      const req = lib.request(options, (res) => {
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => {
          const raw = Buffer.concat(chunks).toString();
          try {
            resolve({ status: res.statusCode, headers: res.headers, data: JSON.parse(raw) });
          } catch {
            resolve({ status: res.statusCode, headers: res.headers, data: raw });
          }
        });
      });
      req.on("error", reject);
      if (payload) req.write(payload);
      req.end();
    });
  }
  
  function _extractSessionId(setCookieArr) {
    if (!setCookieArr) return null;
    const cookies = Array.isArray(setCookieArr) ? setCookieArr : [setCookieArr];
    for (const c of cookies) {
      const m = c.match(/session_id=([^;]+)/);
      if (m) return m[1];
    }
    return null;
  }
  
  async function _routePreview(query, sessionCookie = "") {
    const headers = sessionCookie ? { Cookie: sessionCookie } : {};
    const res = await _vyrRequest("POST", `${_BASE}/api/search/route-preview`, { query }, headers);
    if (res.status !== 200) throw new Error(`request nakaam [rp] status=${res.status}`);
    const sid = _extractSessionId(res.headers["set-cookie"]);
    return { route: res.data, sessionId: sid };
  }
  
  async function _fullSearch(query, routePreview, sessionId = "") {
    const headers = sessionId ? { Cookie: `session_id=${sessionId}` } : {};
    const res = await _vyrRequest("POST", `${_BASE}/`, { data: query, route_preview: routePreview, search_mode: "web_search" }, headers);
    if (res.status !== 200) throw new Error(`request nakaam [fs] status=${res.status}`);
    return res.data;
  }
  
  function _buildResult(raw) {
    const a = raw.answer || raw;
    return {
      song: a.song ?? null,
      artist: a.artist ?? null,
      album: a.album ?? null,
      year: a.year_song_released ?? a.year ?? null,
      genre: a.genre ?? null,
      confidence: a.router_confidence ?? null,
      lyrics: (a.plain_lyrics && a.plain_lyrics !== "n/a") ? a.plain_lyrics : null,
      relevantChunk: (a.most_relevant_chunk && a.most_relevant_chunk !== "n/a") ? a.most_relevant_chunk : null,
      previewUrl: a.preview_audio_url ?? null,
      albumArtwork: a.album_artwork_url ?? a.album_artwork ?? null,
      youtubeUrl: a.Youtube_URL ?? a.youtube_url ?? null,
    };
  }
  
  async function search(query) {
    const { route: routeData, sessionId } = await _routePreview(query, "");
    const sid = sessionId || routeData.session_id;
    const routePreview = routeData.route ?? routeData;
    const fullData = await _fullSearch(query, routePreview, sid);
    return _buildResult(fullData);
  }
  
  async function handler(m, { sock }) {
    const query = m.args.join(" ") || m.text?.trim();
  
    if (!query) {
      return m.reply("❌ Enter karein piece Lyrics ya Name Song jo chahte hain searched.\n\nExample: `.sts ku rona membayangkan`");
    }
  
    await m.react("🕕");
  
    try {
      const result = await search(query);
  
      if (!result.song) {
        await m.react("❌");
        return m.reply("⚠️ Gana nahi mila. Koshish karein istemal karein Lyrics jo zyada spesifik.");
      }
  
      let caption = `🎵 *Talash THAT Gana* 🎵\n\n`;
      caption += `*Unwan:* ${result.song}\n`;
      if (result.artist) caption += `*Artis:* ${result.artist}\n`;
      if (result.album) caption += `*Album:* ${result.album}\n`;
      if (result.year) caption += `*Saal:* ${result.year}\n`;
      if (result.genre) caption += `*Genre:* ${result.genre}\n`;
      if (result.youtubeUrl) caption += `*YouTube:* ${result.youtubeUrl}\n`;
      if (result.relevantChunk) caption += `\n*Match:* ${result.relevantChunk}\n`;
      
      if (result.albumArtwork) {
        await sock.sendMessage(m.chat, {
          image: { url: result.albumArtwork },
          caption: caption.trim()
        }, { quoted: m });
      } else {
        await m.reply(caption.trim());
      }
  
      if (result.lyrics) {
        await sock.sendMessage(m.chat, { text: `*Lirik:*\n\n${result.lyrics}` }, { quoted: m });
      }
  
      if (result.previewUrl) {
        await sock.sendMessage(m.chat, {
          audio: { url: result.previewUrl },
          mimetype: "audio/mpeg",
          ptt: false
        }, { quoted: m });
      }
  
      await m.react("✅");
  
    } catch (error) {
      console.error("[SearchThatSong]", error.message);
      await m.react("☢");
      m.reply("😔 Koi error aa gaya hai waqt talash kar raha gana. Server shayad ho raha bermasalah.");
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
