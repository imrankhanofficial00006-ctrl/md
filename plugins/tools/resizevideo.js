// cr: Abdul MD
// tools/resizevideo — ek file: metadata + code feature (gabungan se engine7/plugins/tools/resizevideo.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "resizevideo",
  "command": [
    "resizevideo",
    "resizevid"
  ],
  "category": "tools",
  "desc": "Change resolusi video baghair change ratio",
  "usage": ".resizevideo [chauda] (reply video)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 30,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/resizevideo", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/resizevideo.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const os = __hmDef(require("os"));
  const path = __hmDef(require("path"));
  const ffmpeg = __hmDef(require("fluent-ffmpeg"));
  const ffmpegInstaller = __hmDef(require("@ffmpeg-installer/ffmpeg"));
  
  ffmpeg.setFfmpegPath(ffmpegInstaller.path);
  
  const pluginConfig = {
    name: "resizevideo",
    alias: ["resizevid"],
    category: "tools",
    description: "Change resolusi video baghair change ratio",
    usage: ".resizevideo [chauda] (reply video)",
    example: ".resizevideo 640",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 30,
    energi: 2,
    isEnabled: true,
  };
  
  function getVideo(m) {
    if (m?.quoted?.isVideo || m?.quoted?.type === "videoMessage") return m.quoted;
    if (m?.isVideo) return m;
    return null;
  }
  
  async function handler(m, { sock }) {
    const q = getVideo(m);
    if (!q) {
      return m.reply(
        `📹 *RESIZE VIDEO*\n\n` +
        `Reply video phir istemal karein:\n` +
        `${m.prefix}resizevideo\n` +
        `${m.prefix}resizevideo 640\n\n` +
        `Size jo Available: 360, 480, 640, 720, 1080`,
      );
    }
  
    const widthArg = Number.parseInt(m.args?.[0] || "", 10);
    const allowed = [360, 480, 640, 720, 1080];
  
    try {
      const buffer = await q.download?.();
      if (!buffer?.length) throw new Error("Video nakaam downloaded.");
      if (buffer.length > 60 * 1024 * 1024) {
        return m.reply("❌ Size video bohot bada hai. Max 60 MB.");
      }
  
      const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "haimiya-resize-"));
      const input = path.join(tempDir, "input.mp4");
      const output = path.join(tempDir, "output.mp4");
      fs.writeFileSync(input, buffer);
  
      const metadata = await new Promise((resolve, reject) => {
        ffmpeg.ffprobe(input, (err, data) => {
          if (err) return reject(err);
          const stream = data.streams?.find((s) => s.codec_type === "video");
          if (!stream?.width || !stream?.height) {
            return reject(new Error("Resolusi video nahi sakta hai read kiya gaya."));
          }
          resolve({ width: stream.width, height: stream.height });
        });
      });
  
      if (!Number.isFinite(widthArg)) {
        const list = allowed
          .map((w) => {
            const h = Math.round((w / metadata.width) * metadata.height);
            return `• ${w}x${h}`;
          })
          .join("\n");
        fs.rmSync(tempDir, { recursive: true, force: true });
        return m.reply(
          `📐 Resolusi asli: *${metadata.width}x${metadata.height}*\n\n` +
          `Size jo Available:\n${list}\n\n` +
          `Misaal: ${m.prefix}resizevideo 640`,
        );
      }
  
      const targetWidth = Math.min(
        allowed.reduce((best, n) =>
          Math.abs(n - widthArg) < Math.abs(best - widthArg) ? n : best,
        allowed[0]),
        metadata.width,
      );
      const targetHeight = Math.round(
        (targetWidth / metadata.width) * metadata.height,
      );
  
      await m.reply(
        `⏳ Meresize video ke *${targetWidth}x${targetHeight}*...`,
      );
  
      await new Promise((resolve, reject) => {
        ffmpeg(input)
          .videoFilters([
            `scale=${targetWidth}:${targetHeight}:force_original_aspect_ratio=decrease`,
          ])
          .outputOptions(["-c:v libx264", "-preset veryfast", "-crf 23", "-c:a aac"])
          .on("end", resolve)
          .on("error", reject)
          .save(output);
      });
  
      await sock.sendMessage(
        m.chat,
        {
          video: fs.readFileSync(output),
          caption: `✅ Video kamyab diresize ke *${targetWidth}x${targetHeight}*`,
        },
        { quoted: m },
      );
  
      fs.rmSync(tempDir, { recursive: true, force: true });
    } catch (error) {
      console.error("[resizevideo]", error);
      return m.reply(`❌ Nakaam resize video: ${error.message}`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
