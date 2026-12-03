// cr: Abdul MD
// talash/splaych — ek file: metadata + code feature (gabungan se engine8/plugins/talash/splaych.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "splaych",
  "command": [
    "splaych",
    "spch",
    "spotifysaluran",
    "spoplaych"
  ],
  "category": "search",
  "desc": "Play karein Music Spotify ke Channel (convert opus)",
  "usage": ".splaych <judul lagu>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 15,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/splaych", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/splaych.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const crypto = __hmDef(require("crypto"));
  const axios = __hmDef(require("axios"));
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const { exec } = require("child_process");
  const { promisify } = require("util");
  const config = __hmDef(require("../../lib/ext/config.e8.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  const { saluranCtx } = require("../../lib/ext/src/lib/haimiya-context.e8.js");
  
  const run = promisify(exec);
  
  const pluginConfig = {
    name: "splaych",
    alias: ["spch", "spotifysaluran", "spoplaych"],
    category: "search",
    description: "Play karein gana Spotify ke Channel (convert opus)",
    usage: ".splaych <unwan gana>",
    example: ".splaych shut it down",
    cooldown: 15,
    energi: 1,
    isEnabled: true,
  };
  
  function fmtDuration(s) {
    const m = Math.floor(s / 60);
    const sc = s % 60;
    return `${m}:${sc.toString().padStart(2, "0")}`;
  }
  
  async function spoplay(query) {
    const { data } = await axios.get(
      "https://api.azbry.com/api/download/spoplay",
      { params: { q: query }, timeout: 20000 },
    );
    if (!data?.status || !data?.result) throw new Error(data?.message || "API Failed.");
    return data.result;
  }
  
  async function toOggOpus(mp3Buf) {
    const tmp = path.join(process.cwd(), "temp");
    if (!fs.existsSync(tmp)) fs.mkdirSync(tmp, { recursive: true });
    const id = crypto.randomBytes(6).toString("hex");
    const inp = path.join(tmp, `in_${id}.mp3`);
    const out = path.join(tmp, `out_${id}.ogg`);
    fs.writeFileSync(inp, mp3Buf);
    await run(
      `ffmpeg -y -i "${inp}" -vn -map_metadata -1 -ac 1 -ar 48000 -c:a libopus -b:a 96k -vbr on -application audio -f ogg "${out}"`,
    );
    const buf = fs.readFileSync(out);
    try { fs.unlinkSync(inp); } catch {}
    try { fs.unlinkSync(out); } catch {}
    return buf;
  }
  
  async function handler(m, { sock }) {
    const raw = m.text?.trim() || "";
    let chId = config?.saluran?.id;
    let chName = config?.saluran?.name || config?.bot?.name || "Abdul MD";
    let q = raw;
  
    const idchMatch = raw.match(/--idch\s+(\S+)/);
    if (idchMatch) {
      chId = idchMatch[1];
      chName = chId;
      q = raw.replace(/--idch\s+\S+/, "").trim();
    }
  
    if (!q)
      return m.reply(
        `╭─ 🎵 *SPOTIFY PLAY CHANNEL*\n` +
        `│·Query: \`${m.prefix}splaych <unwan gana>\`\n` +
        `│·Custom: \`${m.prefix}splaych --idch <id> <unwan>\`\n` +
        `╰───────────────────────────`,
      );
  
    if (!chId)
      return m.reply(`❌ Channel abhi nahi configured. Istemal karein \`--idch <id>\` ya set karein mein config.js`);
  
    await m.react("🔎");
  
    try {
      const result = await spoplay(q);
  
      const caption =
        `╭─ 🎵 *NOW PLAYING*\n` +
        `│·Unwan: ${result.title}\n` +
        `│·Artist: ${result.artist}\n` +
        `│·Album: ${result.album}\n` +
        `│·Durasi: ${fmtDuration(result.duration)}\n` +
        `│·Saluran: ${chId}\n` +
        `╰───────────────────────────\n` +
        `_⏳ Bhej raha audio ke Channel..._`;
  
      await sock.sendMessage(
        m.chat,
        { image: { url: result.cover }, caption },
        { quoted: m },
      );
  
      await m.react("🎵");
  
      const mp3Buf = Buffer.from(
        (await axios.get(result.downloadLink, {
          responseType: "arraybuffer",
          timeout: 60000,
        })).data,
      );
  
      if (mp3Buf.length < 50000) throw new Error("Audio bohot chota hai");
  
      const opusBuf = await toOggOpus(mp3Buf);
      if (opusBuf.length < 10000) throw new Error("Convert opus nakaam");
  
      await sock.sendMessage(chId, {
        audio: opusBuf,
        mimetype: "audio/ogg; codecs=opus",
        ptt: true,
        contextInfo: {
          ...saluranCtx(),
          forwardedNewsletterMessageInfo: {
            newsletterJid: chId,
            serverMessageId: 100,
            newsletterName: chName,
          },
        },
      });
  
      await m.react("✅");
      m.reply(`✅ *${result.title}* kamyab bheja gaya ke Channel`);
  
    } catch (e) {
      console.error("[splaych]", e.message);
      await m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
