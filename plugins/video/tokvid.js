// cr: Abdul MD
// converter/tokvid — ek file: metadata + code feature (gabungan se engine8/plugins/converter/tokvid.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "tokvid",
  "command": [
    "tokvid",
    "imagetovideo",
    "phototovideo",
    "itv"
  ],
  "category": "video",
  "desc": "Merge karein Photo aur Music ban gaya video",
  "usage": ".tokvid (reply Photo)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 30,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/converter").split('\\').join('/')
module.exports = __hm.plugin("converter/tokvid", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tokvid.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { exec } = require("child_process");
  const { promisify } = require("util");
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  
  const execAsync = promisify(exec);
  
  const pluginConfig = {
    name: "tokvid",
    alias: ["imagetovideo", "phototovideo", "itv"],
    category: "video",
    description: "Merge karein Photo aur gana ban gaya video",
    usage: ".tokvid (reply Photo)",
    example: ".tokvid (reply Photo)",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 30,
    energi: 2,
    isEnabled: true,
  };
  
  const TMP = "./tmp";
  if (!fs.existsSync(TMP)) fs.mkdirSync(TMP, { recursive: true });
  
  const waiting = new Map();
  
  function getMime(obj) {
    if (!obj) return "";
    return (
      obj.mimetype ||
      obj.msg?.mimetype ||
      obj.message?.imageMessage?.mimetype ||
      obj.message?.audioMessage?.mimetype ||
      obj.message?.mimetype ||
      ""
    );
  }
  
  function getMsgType(obj) {
    if (!obj) return "";
    return (
      obj.mtype ||
      obj.type ||
      (obj.message ? Object.keys(obj.message)[0] : "") ||
      ""
    );
  }
  
  async function handler(m, { sock }) {
    const userId = m.sender;
  
    if (waiting.has(userId)) {
      const directMime = getMime(m);
      const directType = getMsgType(m);
      const quotedMime = getMime(m.quoted);
      const quotedType = getMsgType(m.quoted);
  
      const isDirectAudio =
        directMime.startsWith("audio/") ||
        directMime.includes("ogg") ||
        directType === "audioMessage";
  
      const isQuotedAudio =
        quotedMime.startsWith("audio/") ||
        quotedMime.includes("ogg") ||
        quotedType === "audioMessage";
  
      if (!isDirectAudio && !isQuotedAudio) {
        return m.reply("❌ Wo nahi hai audio! Bhejein ya reply karein file audio/gana ya.");
      }
  
      const { imgBuffer, id } = waiting.get(userId);
      waiting.delete(userId);
  
      m.react("🕕");
  
      const imgPath = path.join(TMP, `${id}_img.jpg`);
      const audPath = path.join(TMP, `${id}_aud.mp3`);
      const outPath = path.join(TMP, `${id}_out.mp4`);
  
      try {
        fs.writeFileSync(imgPath, imgBuffer);
  
        const audBuffer = isDirectAudio
          ? await m.download()
          : await m.quoted.download();
        fs.writeFileSync(audPath, audBuffer);
  
        const { stdout: durOut } = await execAsync(
          `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${audPath}"`
        );
        const duration = parseFloat(durOut.trim()) || 60;
  
        const { stdout: dimOut } = await execAsync(
          `ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=s=x:p=0 "${imgPath}"`
        );
        let [imgW, imgH] = dimOut.trim().split("x").map(Number);
  
        imgW = imgW % 2 === 0 ? imgW : imgW - 1;
        imgH = imgH % 2 === 0 ? imgH : imgH - 1;
  
        const MAX_DIM = 1280;
        if (imgW > MAX_DIM || imgH > MAX_DIM) {
          if (imgW >= imgH) {
            imgH = Math.round((imgH * MAX_DIM) / imgW / 2) * 2;
            imgW = MAX_DIM;
          } else {
            imgW = Math.round((imgW * MAX_DIM) / imgH / 2) * 2;
            imgH = MAX_DIM;
          }
        }
  
        await execAsync(
          `ffmpeg -y -loop 1 -i "${imgPath}" -i "${audPath}" -c:v libx264 -tune stillimage -c:a aac -b:a 192k -pix_fmt yuv420p -shortest -t ${duration} -vf "scale=${imgW}:${imgH}" "${outPath}"`
        );
  
        const videoBuffer = fs.readFileSync(outPath);
  
        m.react("✅");
        await sock.sendMessage(
          m.chat,
          {
            video: videoBuffer,
            caption: "🎬 *Video kamyab banaya gaya!*",
            mimetype: "video/mp4",
          },
          { quoted: m }
        );
      } catch (error) {
        console.error("[TOKVID]", error.message);
        m.react("☢");
        m.reply("😔 *Failed! Create nahi ho saka video.*\n\nMake sure karein ffmpeg terinstall server par.");
      } finally {
        [imgPath, audPath, outPath].forEach((f) => {
          if (fs.existsSync(f)) fs.unlinkSync(f);
        });
      }
  
      return;
    }
  
    const quoted = m.quoted;
    if (!quoted) {
      return m.reply(
        `🎬 *ᴠɪᴅᴇᴏ ᴍᴀᴋᴇʀ*\n\n> Reply Photo pehle ya!\n\n\`Misaal: ${m.prefix}tokvid\` (sath sath reply Photo)`
      );
    }
  
    const mime = getMime(quoted);
    const mtype = getMsgType(quoted);
  
    const isImage =
      mime.startsWith("image/") ||
      mtype === "imageMessage" ||
      mtype === "image";
  
    if (!isImage) {
      return m.reply("❌ Jo mein-reply zaroori hai Photo ya!");
    }
  
    const imgBuffer = await quoted.download();
    const id = Date.now();
  
    waiting.set(userId, { imgBuffer, id });
  
    setTimeout(() => {
      if (waiting.has(userId)) {
        waiting.delete(userId);
      }
    }, 2 * 60 * 1000);
  
    m.reply("✅ *Photo received!*\n\nAbhi send ya reply karein audio/lagunya ya. Aapke paas hai Time *2 minute*.");
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
