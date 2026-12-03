// cr: Abdul MD
// tools/alultimate — ek file: metadata + code feature (gabungan se engine7/plugins/tools/alultimate.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "alultimate",
  "command": [
    "alultimate",
    "purestatus"
  ],
  "category": "tools",
  "desc": "Convert document/link to image/video HD (Anti-Buffering) v2",
  "usage": ".swhd2 [link / caption]",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 10,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/alultimate", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/alultimate.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { exec } = require("child_process");
  const { promisify } = require("util");
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const axios = __hmDef(require("axios"));
  
  const execPromise = promisify(exec);
  
  const pluginConfig = {
    name: "alultimate",
    alias: ['alultimate', 'purestatus'],
    category: "tools",
    description: "Convert document/link to image/video HD (Anti-Buffering) v2",
    usage: ".swhd2 [link / caption]",
    example: ".swhd2 https://catbox.moe/example.mp4 [caption]",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 10,
    isEnabled: true,
  };
  
  // Helper ke liye deteksi URL
  function isUrl(str) {
    try {
      return /^https?:\/\//i.test(str);
    } catch {
      return false;
    }
  }
  
  async function handler(m, { sock, text, command, prefix }) {
    const args = text ? text.split(/\s+/) : [];
    const possibleUrl = args[0] || '';
    const hasUrl = isUrl(possibleUrl);
  
    if (!m.isMedia && !m.hasQuotedMedia && !hasUrl) {
      return await sock.sendMessage(
        m.chat,
        {
          text: `⚠️ *Format Ghalat*\n\n` +
                `📌 *Method Istemal karein:*\n` +
                `1. *Reply/Bhejein Document:* \`${prefix || '.'}${command} [caption]\`\n` +
                `2. *Istemal karein Link:* \`${prefix || '.'}${command} https://link-media.com/file.mp4 [caption]\``,
        },
        { quoted: m }
      );
    }
  
    await m.react('✨');
  
    let inputPath = null;
    let outputPath = null;
  
    try {
      let buffer = null;
      let mimeType = '';
      let captionText = '';
  
      // CASE 1: Agar use kar raha hai Link / URL Direct
      if (hasUrl) {
        captionText = args.slice(1).join(' ') || '';
        
        const response = await axios.get(possibleUrl, {
          responseType: 'arraybuffer',
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
          },
          timeout: 60000
        });
  
        buffer = Buffer.from(response.data);
        mimeType = response.headers['content-type'] || '';
  
        if (!mimeType || mimeType.includes('octet-stream')) {
          const ext = path.extname(possibleUrl).toLowerCase();
          if (['.mp4', '.mov', '.mkv', '.webm', '.avi'].includes(ext)) mimeType = 'video/mp4';
          else if (['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) mimeType = 'image/jpeg';
        }
      } 
      // CASE 2: Agar Reply / Bhejein Media / Document seedha
      else {
        captionText = text || m.text || '';
        buffer = m.isQuoted ? await m.quoted.download() : await m.download();
        
        mimeType = m.isQuoted 
          ? (m.quoted.mimetype || m.quoted.message?.documentMessage?.mimetype) 
          : (m.mimetype || m.message?.documentMessage?.mimetype);
      }
  
      if (!buffer || buffer.length === 0) {
        throw new Error('Nakaam fetch kar raha hai buffer/file media.');
      }
  
      if (!mimeType) {
        throw new Error('Mimetype nahi mila se media/link.');
      }
  
      // PROCESS CONVERT VIDEO
      if (mimeType.startsWith('video/')) {
        const time = Date.now();
        inputPath = path.join('.', `input_${time}.mp4`);
        outputPath = path.join('.', `output_${time}.mp4`);
  
        fs.writeFileSync(inputPath, buffer);
  
        try {
          await execPromise(`ffmpeg -i "${inputPath}" -c copy -movflags +faststart "${outputPath}" -y`);
        } catch (ffmpegErr) {
          await execPromise(`ffmpeg -i "${inputPath}" -vcodec libx264 -pix_fmt yuv420p -acodec aac -movflags +faststart "${outputPath}" -y`);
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
      } 
      // PROCESS Tasveer
      else if (mimeType.startsWith('image/')) {
        await sock.sendMessage(
          m.chat,
          {
            image: buffer,
            mimetype: mimeType,
            caption: captionText,
          },
          { quoted: m }
        );
      } 
      else {
        throw new Error(`Type media nahi supported: ${mimeType}`);
      }
  
      await m.react('✅');
    } catch (err) {
      console.error('[SWHD2 ERROR]', err);
      await m.react('❌');
      await sock.sendMessage(
        m.chat,
        {
          text: `❌ *Nakaam convert media/link (SWHD BY AL 53RUPU7)*\n\n> ${err.message}`,
        },
        { quoted: m }
      );
    } finally {
      if (inputPath && fs.existsSync(inputPath)) fs.unlinkSync(inputPath);
      if (outputPath && fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
