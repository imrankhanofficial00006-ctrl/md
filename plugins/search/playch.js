// cr: Abdul MD
// talash/playch — ek file: metadata + code feature (gabungan se engine3/plugins/talash/playch.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "playch",
  "command": [
    "pch",
    "playsaluran"
  ],
  "category": "search",
  "desc": "Play karein Music ke Channel (convert opus)",
  "usage": ".playch <query> ya .playch --idch <id> <query>",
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
module.exports = __hm.plugin("search/playch", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/playch.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const crypto = __hmDef(require("crypto"));
  const axios = __hmDef(require("axios"));
  const yts = __hmDef(require("yt-search"));
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const { exec } = require("child_process");
  const { promisify } = require("util");
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const run = promisify(exec);
  const pluginConfig = {
    name: "playch",
    alias: ["pch", "playsaluran"],
    category: "search",
    description: "Play karein Music ke Channel (convert opus)",
    usage: ".playch <query> ya .playch --idch <id> <query>",
    example: ".playch komang",
    cooldown: 15,
    energi: 1,
    isEnabled: true,
  };
  
  function pickVideo(search) {
    const v = search?.videos || [];
    return v.find((x) => x.seconds && x.seconds < 900) || v[0] || null;
  }
  
  function formatViews(n) {
    if (!n) return "0";
    if (n >= 1e6) return (n / 1e6).toFixed(1) + "M";
    if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
    return n.toString();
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
    try {
      fs.unlinkSync(inp);
    } catch { }
    try {
      fs.unlinkSync(out);
    } catch { }
    return buf;
  }
  
  function generateWaveform(audioBuf, samples = 64) {
    const waveform = new Uint8Array(samples);
    const chunkSize = Math.floor(audioBuf.length / samples);
    for (let i = 0; i < samples; i++) {
      const offset = i * chunkSize;
      let sum = 0;
      const len = Math.min(chunkSize, audioBuf.length - offset);
      for (let j = 0; j < len; j++) {
        sum += Math.abs(audioBuf[offset + j] - 128);
      }
      waveform[i] = Math.min(255, Math.floor((sum / len) * 2.5));
    }
    return waveform;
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
        `🎵 *PLAY CHANNEL*\n\n\`${m.prefix}playch <unwan gana>\`\n\`${m.prefix}playch --idch <id_saluran> <unwan gana>\``,
      );
    if (!chId)
      return m.reply(
        `❌ Channel abhi nahi configured. Istemal karein \`--idch <id>\` ya set karein mein config.js`,
      );
  
    m.react("🔎");
    try {
      const { videos } = await yts(q);
      const video = pickVideo({ videos });
      if (!video) return m.reply(`❌ Video nahi mila`);
  
      const ytChannel = video.author?.name || video.author?.username || "Unknown";
      
      const res = await axios.get(`https://api.azbry.com/api/download/ytmp3?url=${encodeURIComponent(video.url)}`, { timeout: 60000 });
      const data = res.data;
      if (!data.status || !data.result || !data.result.download) {
         throw new Error("Nakaam fetch kar raha hai audio se API");
      }
  
      let info = `🎵 *NOW PLAYING (CHANNEL)*\n\n`;
      info += `📌 *Unwan:* ${video.title}\n\n`;
      info += `*DETAIL*\n`;
      info += `👤 Channel: *${ytChannel}*\n`;
      info += `⏱️ Duration: *${video.duration.timestamp}*\n`;
      info += `👀 Views: *${formatViews(video.views)}*\n`;
      info += `📅 Upload: *${video.ago}*\n`;
      info += `🆔 ID: \`${video.videoId}\`\n\n`;
      if (video.description) {
        const desc = video.description.substring(0, 150).replace(/\n/g, " ");
        info += `*Deskripsi:*\n_${desc}${video.description.length > 150 ? "..." : ""}_\n\n`;
      }
      info += `📡 Channel: \`${chId}\`\n`;
      info += `🔗 ${video.url}\n\n`;
      info += `_⏳ bhej raha audio ke Channel, meherbani kar ke intezar karein..._`;
  
      await sock.sendMedia(m.chat, video.thumbnail, info, m, { type: "image" });
  
      m.react("🎵");
  
      const audioRes = await axios.get(data.result.download, { responseType: "arraybuffer", timeout: 60000 });
      const mp3Buf = Buffer.from(audioRes.data);
  
      if (mp3Buf.length < 50000) throw new Error("Audio bohot chota hai");
      const opusBuf = await toOggOpus(mp3Buf);
      if (opusBuf.length < 10000) throw new Error("Convert opus nakaam");
      const title = video.title;
  
      const waveform = generateWaveform(opusBuf);
      await sock.sendMessage(chId, {
        audio: opusBuf,
        mimetype: "audio/ogg; codecs=opus",
        ptt: true,
        waveform: Array.from(waveform),
      });
      m.react("✅");
      m.reply(`✅ *${title}* kamyab bheja gaya ke Channel`);
    } catch (e) {
      console.error("[PlayCh]", e);
      m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
