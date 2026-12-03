// cr: Abdul MD
// downloader/down-myinstants — ek file: metadata + code feature (gabungan se engine2/plugins/downloader/down-myinstants.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "instants",
    "myinstants",
    "sound"
  ],
  "category": "downloader",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature myinstants (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/downloader").split('\\').join('/')
module.exports = __hm.plugin("downloader/down-myinstants", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/down-myinstants.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  /**
 * Name: Search Sound effect (MyInstants)
 * Credit By Zx
 * 
 * Changed ke ESM Plugin ke sath System Select karein Number ki taraf se Gemini
 */
  
  const cheerio = __hmNs(require("cheerio"));
  const fs = __hmDef(require("fs/promises"));
  const { createWriteStream } = require("fs");
  const { Readable } = require("stream");
  const { pipeline } = require("stream/promises");
  const path = __hmDef(require("path"));
  const os = __hmDef(require("os"));
  
  // ================== CLASS SCRAPER ================== //
  class MyInstants {
    static DEFAULT_USER_AGENT = "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Mobile Safari/537.36";
  
    constructor(options = {}) {
      this.baseUrl = options.baseUrl || "https://www.myinstants.com";
      this.timeoutMs = options.timeoutMs ?? 30000;
      this.maxRetries = options.maxRetries ?? 3;
      this.delayMs = options.delayMs ?? 1500;
      this.headers = {
        "User-Agent": options.userAgent || MyInstants.DEFAULT_USER_AGENT,
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9,id;q=0.8",
        Referer: `${this.baseUrl}/`,
      };
    }
  
    _sleep(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); }
    _absUrl(url) { try { return url ? new URL(url, this.baseUrl).toString() : null; } catch { return null; } }
    _cleanText(text) { return String(text || "").replace(/\s+/g, " ").trim(); }
    _safeFileName(name) { return String(name || "audio.mp3").split("/").pop().replace(/[^a-zA-Z0-9_.-]+/g, "_").slice(0, 180) || "audio.mp3"; }
  
    _extractAudioPath(onclick = "") {
      const match = String(onclick).match(/play\(\s*['"]([^'"]+)['"]/);
      return match?.[1] || null;
    }
    _extractSlug(onclick = "") {
      const match = String(onclick).match(/play\(\s*['"][^'"]+['"]\s*,\s*['"][^'"]*['"]\s*,\s*['"]([^'"]+)['"]\s*\)/);
      return match?.[1] || null;
    }
  
    async _fetch(url, options = {}) {
      for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), this.timeoutMs);
        try {
          const response = await fetch(url, { ...options, headers: { ...this.headers, ...(options.headers || {}) }, signal: controller.signal });
          clearTimeout(timer);
          if (!response.ok && attempt === this.maxRetries) throw new Error(`HTTP ${response.status}`);
          if (response.ok) return response;
        } catch (error) {
          clearTimeout(timer);
          if (attempt === this.maxRetries) throw error;
          await this._sleep(this.delayMs * attempt);
        }
      }
    }
  
    buildUrl(pathname, params = {}) {
      const url = new URL(pathname.startsWith("/") ? pathname : `/${pathname}`, this.baseUrl);
      for (const [key, value] of Object.entries(params)) if (value) url.searchParams.set(key, String(value));
      return url.toString();
    }
  
    parseInstantList(html) {
      const $ = cheerio.load(html);
      const items = [];
      $(".instant").each((index, element) => {
        const link = $(element).find("a.instant-link");
        const button = $(element).find("button.small-button");
        const onclick = button.attr("onclick") || "";
        const href = link.attr("href") || "";
        const title = this._cleanText(link.text() || button.attr("title")?.replace(/^Play\s+/i, "").replace(/\s+sound$/i, "") || "");
        const audioPath = this._extractAudioPath(onclick);
        const slug = this._extractSlug(onclick) || href.split("/").filter(Boolean).pop() || null;
        items.push({ position: index + 1, title, slug, mp3Url: audioPath ? this._absUrl(audioPath) : null });
      });
      return items;
    }
  
    async searchAll(query, { maxPages = 1, limit = 10 } = {}) {
      const results = [];
      for (let page = 1; page <= maxPages; page++) {
        const url = this.buildUrl("/en/search/", { name: query, ...(page > 1 ? { page } : {}) });
        const html = await (await this._fetch(url)).text();
        const items = this.parseInstantList(html);
        if (!items.length) break;
        results.push(...items);
        if (results.length >= limit) return results.slice(0, limit);
        if (page < maxPages) await this._sleep(this.delayMs);
      }
      return results;
    }
  
    async getInstantDetail(slug) {
      const url = this.buildUrl(`/en/instant/${slug}/`);
      const html = await (await this._fetch(url)).text();
      const $ = cheerio.load(html);
      let mp3Url = html.match(/var\s+preloadAudioUrl\s*=\s*['"]([^'"]+)['"]/)?.[1] || this._extractAudioPath($("#instant-page-button-element").attr("onclick") || "");
      mp3Url = mp3Url ? this._absUrl(mp3Url) : null;
      return { title: this._cleanText($("#instant-page-title").first().text()), mp3Url, mp3Filename: mp3Url ? this._safeFileName(mp3Url) : null };
    }
  
    async downloadBySlug(slug, outputDir = "./downloads") {
      const detail = await this.getInstantDetail(slug);
      if (!detail.mp3Url) throw new Error(`MP3 nahi mila ke liye: ${slug}`);
      await fs.mkdir(outputDir, { recursive: true });
      const filePath = path.join(outputDir, detail.mp3Filename);
      const response = await this._fetch(detail.mp3Url);
      await pipeline(Readable.fromWeb(response.body), createWriteStream(filePath));
      return { ...detail, filePath };
    }
  }
  
  // ================== HANDLER BOT ================== //
  
  // Jagah save kar raha hai nateeja talash temporary ki bunyad par number Sender
  const searchSession = new Map();
  
  let handler = async (m, { conn, args, command, usedPrefix }) => {
    if (!args[0]) {
      return m.reply(`*Guide Usage MyInstants*\n\n1. Talash karein sound:\n*${usedPrefix + command} talash <query>*\nMisaal: *${usedPrefix + command} talash vine boom*\n\n2. Play karein se number nateeja talash:\n*${usedPrefix + command} play <number>*\nMisaal: *${usedPrefix + command} play 1*`);
    }
  
    const action = args[0].toLowerCase();
    const query = args.slice(1).join(" ");
    const scraper = new MyInstants();
  
    if (action === "search") {
      if (!query) return m.reply(`Daalein unwan sound jo chahte hain searched!\nMisaal: *${usedPrefix + command} talash vine boom*`);
      
      await m.reply("Talash kar raha sound...");
      try {
        // Lein top 10 talash
        const results = await scraper.searchAll(query, { maxPages: 1, limit: 10 });
        if (!results.length) return m.reply("Sound nahi mila.");
  
        // Save karein nateeja ke session memory ki bunyad par number WA Sender (m.sender)
        searchSession.set(m.sender, results);
  
        let txt = `*MYINSTANTS Talash Nataij*\n_Pencarian: ${query}_\n\n`;
        results.forEach((res, i) => {
          txt += `*${i + 1}.* ${res.title}\n`;
        });
        txt += `\nType karein *${usedPrefix + command} play <number>* ke liye download kar raha audio.\nMisaal: *${usedPrefix + command} play 1*`;
        
        return m.reply(txt);
      } catch (e) {
        return m.reply(`Koi error aa gaya hai waqt talash kar raha: ${e.message}`);
      }
  
    } else if (action === "play") {
      if (!query) return m.reply(`Number likhein urut sound jo chahte hain played!\nMisaal: *${usedPrefix + command} play 1*`);
      
      let targetSlug = query;
  
      // Check karein kya user menginput number (number urut)
      if (!isNaN(query)) {
        const index = parseInt(query) - 1;
        const userSession = searchSession.get(m.sender);
  
        if (!userSession) {
          return m.reply(`Aap abhi nahi kar raha hai talash ya Session ho chuka Expired.\nPlease talash karein dobara ke sath *${usedPrefix + command} talash <query>*`);
        }
        if (!userSession[index]) {
          return m.reply(`Number *${query}* nahi maujood hai mein list pencarianmu. Number likhein jo sahi.`);
        }
        targetSlug = userSession[index].slug;
      }
  
      await m.reply("Download kar raha sound...");
      try {
        const tmpDir = os.tmpdir();
        const downloaded = await scraper.downloadBySlug(targetSlug, tmpDir);
  
        // Bhejein audio
        await conn.sendMessage(m.chat, { 
          audio: { url: downloaded.filePath }, 
          mimetype: 'audio/mpeg', 
          ptt: false // Badlein toh true agar chahte hain bheja gaya shaped Awaz Note
        }, { quoted: m });
  
        // Delete karein file se storage temporer
        await fs.unlink(downloaded.filePath).catch(() => {});
        
      } catch (e) {
        return m.reply(`Nakaam playing sound: ${e.message}`);
      }
  
    } else {
      return m.reply(`Action nahi recognized! Istemal karein *talash* ya *play*.`);
    }
  };
  
  handler.help = ["myinstants search <query>", "myinstants play <nomor>"];
  handler.tags = ["downloader", "search"];
  handler.command = /^(myinstants|sound|instants)$/i;
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
