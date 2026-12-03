// cr: Abdul MD
// sticker/pinpack — ek file: metadata + code feature (gabungan se engine3/plugins/sticker/pinpack.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "pinpack",
  "command": [
    "pinpack",
    "ppack",
    "pinsticker",
    "pinsearchpack"
  ],
  "category": "sticker",
  "desc": "search karein Image Pinterest phir jadikan sticker pack",
  "usage": ".pinpack <query>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 20,
  "energi": 3,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/sticker").split('\\').join('/')
module.exports = __hm.plugin("sticker/pinpack", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/pinpack.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const _sharp = __hmDef(require("sharp"));
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { f } = require("../../lib/ext/src/lib/haimiya-http.js");
  const { addExifToWebp } = require("../../lib/ext/src/lib/haimiya-exif.js");
  
  function getSharp() {
    return _sharp;
  }
  
  const MAX_STICKERS = 20;
  const DOWNLOAD_DELAY = 700;
  
  async function downloadBuffer(url) {
    const res = await axios.get(url, {
      responseType: "arraybuffer",
      timeout: 15000,
      headers: { "User-Agent": "Mozilla/5.0" },
    });
    return Buffer.from(res.data);
  }
  
  async function toWebpSticker(buffer) {
    return (await getSharp())(buffer)
      .resize(512, 512, {
        fit: "contain",
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      })
      .webp({ quality: 80 })
      .toBuffer();
  }
  
  const pluginConfig = {
    name: "pinpack",
    alias: ["ppack", "pinsticker", "pinsearchpack"],
    category: "sticker",
    description: "Talash karein tasveer Pinterest phir jadikan sticker pack",
    usage: ".pinpack <query>",
    example: ".pinpack cat",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 20,
    energi: 3,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const query = m.args?.join(" ")?.trim();
  
    if (!query) {
      return m.reply(
        `── .✦ 𝗣𝗜𝗡 𝗣𝗔𝗖𝗞 ✦. ── 𝜗ৎ\n\n` +
          `Talash karein tasveer Pinterest → jadikan sticker pack!\n\n` +
          `╭─〔 Method Istemal karein 〕───⬣\n` +
          `│  ✦ ${m.prefix}pinpack <query>\n` +
          `╰──────────────⬣\n\n` +
          `*${m.prefix}pinpack anime cat*\n` +
          `*${m.prefix}pinpack aesthetic*\n\n` +
          `.☘︎ ݁˖`,
      );
    }
  
    await m.react("🕕");
  
    try {
      const data = await f(`https://api.siputzx.my.id/api/s/pinterest?query=${query}`);
      const results = data?.data?.slice(0, MAX_STICKERS);
  
      if (!results || results.length === 0) {
        await m.react("✘");
        return m.reply(`── .✦ ──\n\n> Nahi mila nateeja ke liye: *${query}* .☘︎ ݁˖`);
      }
  
      await m.reply(
        `── .✦ ──\n\n> Download kar raha *${results.length}* tasveer se Pinterest\n> Phir dikonversi ke sticker pack... .☘︎ ݁˖`,
      );
  
      const stickerBuffers = [];
  
      for (const item of results) {
        const imageUrl = item.image_url;
        if (!imageUrl) continue;
  
        try {
          const buf = await downloadBuffer(imageUrl);
          const webp = await toWebpSticker(buf);
          stickerBuffers.push(webp);
          await new Promise((r) => setTimeout(r, DOWNLOAD_DELAY));
        } catch {
          continue;
        }
      }
  
      if (!stickerBuffers.length) {
        await m.react("✘");
        return m.reply(`── .✦ ──\n\n> Nakaam downloading tasveer .☘︎ ݁˖`);
      }
  
      const packname = `Pinterest: ${query}`;
      const author = config.bot?.developer || config.sticker?.author || "Bot";
  
      try {
        await sock.sendStickerPack(m.chat, stickerBuffers, m, {
          name: packname,
          packname,
          publisher: author,
          author,
          description: `Sticker pack se Pinterest: ${query}`,
          emojis: ["❤"],
        });
        await m.react("✓");
      } catch (packErr) { globalThis.__haimiyaCatch?.(packErr);
        console.error("[PinPack] Pack send nakaam:", packErr.message);
        await m.reply(
          `── .✦ ──\n\n> Pack nakaam, bhej raha ek per ek... .☘︎ ݁˖`,
        );
  
        let sent = 0;
        for (const buf of stickerBuffers) {
          try {
            let exifBuf = buf;
            try {
              exifBuf = await addExifToWebp(buf, {
                packname,
                author,
                emojis: ["❤"],
              });
            } catch {}
            await sock.sendMessage(
              m.chat,
              {
                sticker: exifBuf,
                contextInfo: { isForwarded: true, forwardingScore: 1 },
              },
              { quoted: m },
            );
            sent++;
            await new Promise((r) => setTimeout(r, 500));
          } catch {
            continue;
          }
        }
  
        if (sent > 0) {
          await m.react("✓");
          await m.reply(
            `── .✦ ──\n\n> Kamyab bhejein *${sent}* sticker se *${packname}* .☘︎ ݁˖`,
          );
        } else {
          await m.react("✘");
          await m.reply(`── .✦ ──\n\n> Bhejne mein nakami hui sticker .☘︎ ݁˖`);
        }
      }
    } catch (error) { globalThis.__haimiyaCatch?.(error);
      console.error("[PinPack] Error:", error.message);
      await m.react("✘");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
