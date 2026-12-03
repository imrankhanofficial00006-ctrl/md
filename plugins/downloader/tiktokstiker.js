// cr: Abdul MD
// downloader/tiktokstiker — ek file: metadata + code feature (gabungan se engine8/plugins/downloader/tiktokstiker.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "tiktokstiker",
  "command": [
    "tiktokstiker",
    "ttstiker",
    "ttsticker",
    "tiktoksticker",
    "stikertt"
  ],
  "category": "downloader",
  "desc": "Lein Sticker se Comment video TikTok phir bhejein ke taur par sticker pack (via API Cloud)",
  "usage": ".tiktokstiker <url_tiktok> [Amount 1-20]",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 30,
  "energi": 3,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/downloader").split('\\').join('/')
module.exports = __hm.plugin("downloader/tiktokstiker", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tiktokstiker.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e8.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  const { "sharp": _sharp } = require("../../lib/ext/src/lib/haimiya-lazy.js");
  const { addExifToWebp, isValidWebp, isAnimatedWebp } = require("../../lib/ext/src/lib/haimiya-exif.e8.js");
  
  const pluginConfig = {
    name: "tiktokstiker",
    alias: ["ttstiker", "ttsticker", "tiktoksticker", "stikertt"],
    category: "downloader",
    description: "Lein Sticker se Comment video TikTok phir bhejein ke taur par sticker pack (via API Cloud)",
    usage: ".tiktokstiker <url_tiktok> [Amount 1-20]",
    example: ".tiktokstiker https://vt.tiktok.com/ZSbFpJ7mT/ 10",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 30,
    energi: 3,
    isEnabled: true,
  };
  
  const API_URL = "https://api-cloud.my.id/downloader/tiktokstiker";
  const PAGES = 3;
  const DEFAULT_LIMIT = 20;
  const MAX_LIMIT = 20;
  const REQUEST_TIMEOUT = 120000;
  const DOWNLOAD_TIMEOUT = 20000;
  const DOWNLOAD_BATCH = 5;
  const SEND_DELAY = 600;
  const PACK_TARGET_BYTES = 500 * 1024;
  const PACK_MAX_BYTES = 1024 * 1024 - 1024;
  const PACK_QUALITIES = [80, 60, 40, 25];
  
  const TIKTOK_URL = /https?:\/\/(?:[\w-]+\.)?tiktok\.com\/\S+/i;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  
  function usage(prefix, command) {
    return (
      `*ᴛɪᴋᴛᴏᴋ ꜱᴛɪᴋᴇʀ*\n\n` +
      `> Lein Sticker jo istemal hota hai shakhs mein Column Comment video TikTok\n\n` +
      `\`${prefix}${command} <url_tiktok>\`\n` +
      `\`${prefix}${command} <url_tiktok> <jumlah>\`\n\n` +
      `> Amount: 1 pahunch gaya ${MAX_LIMIT} (default ${DEFAULT_LIMIT})\n` +
      `> Sakta hai bhi reply paigham jo contains link TikTok\n\n` +
      `Misaal: \`${prefix}${command} https://vt.tiktok.com/ZSbFpJ7mT/ 10\``
    );
  }
  
  function parseInput(m) {
    const input = String(m.text || "").trim();
    const quotedText = (m.quoted && (m.quoted.text || m.quoted.body || m.quoted.caption)) || "";
  
    const link = (input.match(TIKTOK_URL) || quotedText.match(TIKTOK_URL) || [])[0] || null;
    const rest = input.replace(TIKTOK_URL, " ");
    const num = rest.match(/(?:^|\s)(\d{1,3})(?=\s|$)/);
    const wanted = num ? Number(num[1]) : DEFAULT_LIMIT;
    const limit = Math.min(Math.max(wanted, 1), MAX_LIMIT);
  
    return { link, limit };
  }
  
  function pickStickerUrl(s) {
    const st = s?.sticker;
    if (!st) return null;
    if (st.is_animated) return st.animated_url || st.sticker_url || st.static_url || null;
    return st.static_url || st.sticker_url || st.animated_url || null;
  }
  
  function collectStickers(stickers, limit) {
    const seen = new Set();
    const out = [];
    for (const s of stickers || []) {
      const url = pickStickerUrl(s);
      if (!url) continue;
      const key = s.sticker?.sticker_id || url;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ url, animated: !!s.sticker?.is_animated });
      if (out.length >= limit) break;
    }
    return out;
  }
  
  async function fetchStickers(link, limit) {
    const res = await axios.get(API_URL, {
      params: { url: link, pages: PAGES, limit },
      timeout: REQUEST_TIMEOUT,
      maxContentLength: Infinity,
      validateStatus: () => true,
    });
  
    const data = res.data;
    if (res.status !== 200 || !data || data.status !== true || !data.result) {
      const err = new Error((data && data.error) || `HTTP ${res.status}`);
      err.httpStatus = res.status;
      throw err;
    }
    return data.result;
  }
  
  async function downloadBuffer(url) {
    const res = await axios.get(url, {
      responseType: "arraybuffer",
      timeout: DOWNLOAD_TIMEOUT,
      headers: { "User-Agent": "Mozilla/5.0" },
    });
    return Buffer.from(res.data);
  }
  
  async function toWebp(buffer) {
    if (isValidWebp(buffer)) return buffer;
    try {
      const sharp = await _sharp;
      return await sharp(buffer, { animated: true })
        .resize(512, 512, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .webp({ quality: 80 })
        .toBuffer();
    } catch {
      return null;
    }
  }
  
  async function toPackSticker(buffer) {
    try {
      const sharp = await _sharp;
      const animated = await isAnimatedWebp(buffer);
      let best = null;
      for (const quality of PACK_QUALITIES) {
        const out = await sharp(buffer, { animated })
          .resize(512, 512, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
          .webp({ quality })
          .toBuffer();
        if (!best || out.length < best.length) best = out;
        if (out.length <= PACK_TARGET_BYTES) break;
      }
      return best.length <= PACK_MAX_BYTES ? best : null;
    } catch {
      return buffer.length <= PACK_MAX_BYTES ? buffer : null;
    }
  }
  
  async function downloadAll(items) {
    const buffers = [];
    for (let i = 0; i < items.length; i += DOWNLOAD_BATCH) {
      const batch = items.slice(i, i + DOWNLOAD_BATCH);
      const done = await Promise.all(
        batch.map(async (item) => {
          try {
            const raw = await downloadBuffer(item.url);
            if (!raw.length) return null;
            return await toWebp(raw);
          } catch {
            return null;
          }
        })
      );
      buffers.push(...done.filter(Boolean));
    }
    return buffers;
  }
  
  async function sendOneByOne(sock, m, buffers, packname, author) {
    let sent = 0;
    for (const buf of buffers) {
      try {
        let withExif = buf;
        try {
          withExif = await addExifToWebp(buf, { packname, author, emojis: ["😀"] });
        } catch {}
        await sock.sendMessage(m.chat, { sticker: withExif }, { quoted: m });
        sent++;
        await sleep(SEND_DELAY);
      } catch {
        continue;
      }
    }
    return sent;
  }
  
  async function handler(m, { sock }) {
    const { link, limit } = parseInput(m);
    if (!link) return m.reply(usage(m.prefix, m.command));
  
    try {
      const result = await fetchStickers(link, limit);
      const items = collectStickers(result.stickers, limit);
      const stats = result.statistics || {};
      const video = result.video || {};
  
      if (!items.length) {
        return m.reply(
          `*ᴛɪᴋᴛᴏᴋ ꜱᴛɪᴋᴇʀ*\n\n` +
            `> Nahi maujood hai Sticker mein Comment video ye\n` +
            `> Comment dipindai: ${stats.comments_scanned ?? 0}`
        );
      }
  
      await m.reply(
        `*ᴛɪᴋᴛᴏᴋ ꜱᴛɪᴋᴇʀ*\n\n` +
          (video.author ? `> Video: @${video.author}\n` : "") +
          `> Comment dipindai: ${stats.comments_scanned ?? "-"}\n` +
          `> Sticker mila: ${items.length}\n` +
          (result.partial ? `> Nateeja kuch hissa, kuch hissa Comment abhi nahi terpindai\n` : "") +
          `\nDownloading Sticker...`
      );
  
      const buffers = await downloadAll(items);
      if (!buffers.length) return m.reply("Nakaam download kar raha Sticker. Baad mein dobara koshish karein.");
  
      const packname = video.author ? `TikTok @${video.author}` : "TikTok Sticker";
      const author = config.bot?.developer || config.sticker?.author || "Bot";
  
      if (buffers.length === 1) {
        await sendOneByOne(sock, m, buffers, packname, author);
        return;
      }
  
      try {
        const converted = await Promise.all(buffers.map(toPackSticker));
        const packBuffers = converted.filter(Boolean);
        const tooBig = buffers.filter((_, i) => !converted[i]);
        if (packBuffers.length < 2) throw new Error("Sticker bohot bada hai ke liye banaya gaya pack");
        await sock.sendStickerPack(m.chat, packBuffers, m, {
          name: packname,
          packname,
          publisher: author,
          author,
          description: `Sticker se Comment video TikTok${video.author ? ` @${video.author}` : ""}`,
          emojis: ["😀"],
        });
        if (tooBig.length) await sendOneByOne(sock, m, tooBig, packname, author);
      } catch (packErr) {
        console.error("[tiktokstiker] pack nakaam:", packErr.message);
        const sent = await sendOneByOne(sock, m, buffers, packname, author);
        if (!sent) return m.reply("Nakaam bhej raha Sticker.");
      }
    } catch (error) {
      console.error("[tiktokstiker error]", error.message);
  
      if (error.httpStatus === 400) return m.reply(`Input ghalat hai: ${error.message}`);
      if (error.httpStatus === 429) return m.reply("Layanan ho raha bhara hua ya kena limit. Baad mein dobara koshish karein.");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
