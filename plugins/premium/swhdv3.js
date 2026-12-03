// cr: Abdul MD
// premium/swhdv3 — ek file: metadata + code feature (gabungan se engine7/plugins/premium/swhdv3.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "swhdv3",
  "command": [
    "swhdv3",
    "swhd3"
  ],
  "category": "premium",
  "desc": "Convert document to image/video (Ultra Fast & Zero Buffering)",
  "usage": ".swhdv3 [caption]",
  "owner": false,
  "group": false,
  "private": false,
  "premium": true,
  "cooldown": 10,
  "energi": 10,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/premium").split('\\').join('/')
module.exports = __hm.plugin("premium/swhdv3", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/swhdv3.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { exec } = require("child_process");
  const { promisify } = require("util");
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  
  const execPromise = promisify(exec);
  
  const pluginConfig = {
    name: "swhdv3",
    alias: ["swhd3"],
    category: "premium",
    description: "Convert document to image/video (Ultra Fast & Zero Buffering)",
    usage: ".swhdv3 [caption]",
    example: "reply document ke sath .swhdv3",
    isOwner: false,
    isPremium: true,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 10,
    isEnabled: true,
  };
  
  async function handler(m, { sock, text, command, prefix }) {
    if (!(m.isMedia || m.hasQuotedMedia)) {
      return await sock.sendMessage(
        m.chat,
        {
          text: `⚠️ *Format Ghalat*\n\nMisaal:\nReply document video/image ke sath caption ${prefix || '.'}${command} [caption]`,
        },
        { quoted: m }
      );
    }
  
    await m.react('⏰');
  
    let inputPath = null;
    let outputPath = null;
  
    try {
      const buffer = m.isQuoted ? await m.quoted.download() : await m.download();
      
      let mimeType = m.isQuoted 
        ? (m.quoted.mimetype || m.quoted.message?.documentMessage?.mimetype) 
        : (m.mimetype || m.message?.documentMessage?.mimetype);
  
      if (!mimeType) {
        throw new Error('Mimetype nahi mila se document.');
      }
  
      const captionText = text || m.text || '';
  
      if (mimeType.startsWith('video/')) {
        // 1. Save karein buffer ke temporary file
        const time = Date.now();
        inputPath = path.join('.', `input_${time}.mp4`);
        outputPath = path.join('.', `output_${time}.mp4`);
  
        fs.writeFileSync(inputPath, buffer);
  
        // 2. Optimized FFmpeg V3: Faststart + Fragmented MP4 Streaming + Clean Metadata (-c copy 100% HD)
        try {
          await execPromise(
            `ffmpeg -i "${inputPath}" -c copy -movflags +faststart+frag_keyframe+empty_moov -map_metadata -1 "${outputPath}" -y`
          );
        } catch (ffmpegErr) {
          // Fallback re-encode ultrafast agar video start use karta hai codec ajeeb (Example H.265 / HEVC)
          await execPromise(
            `ffmpeg -i "${inputPath}" -vcodec libx264 -pix_fmt yuv420p -acodec aac -movflags +faststart+frag_keyframe+empty_moov -map_metadata -1 "${outputPath}" -y`
          );
        }
  
        const videoBuffer = fs.readFileSync(outputPath);
  
        await sock.sendMessage(
          m.chat,
          {
            video: videoBuffer,
            mimetype: 'video/mp4',
            caption: captionText,
            ptv: false
          },
          { quoted: m }
        );
      } else if (mimeType.startsWith('image/')) {
        await sock.sendMessage(
          m.chat,
          {
            image: buffer,
            mimetype: mimeType,
            caption: captionText,
          },
          { quoted: m }
        );
      } else {
        throw new Error(`Type media nahi supported: ${mimeType}`);
      }
  
      await m.react('✅');
    } catch (err) {
      console.error('[SWHDV3 ERROR]', err);
      await m.react('❌');
      await sock.sendMessage(
        m.chat,
        {
          text: `❌ *Nakaam convert document*\n\n> ${err.message}`,
        },
        { quoted: m }
      );
    } finally {
      // Clean karein file temporary
      if (inputPath && fs.existsSync(inputPath)) fs.unlinkSync(inputPath);
      if (outputPath && fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
