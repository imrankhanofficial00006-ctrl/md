// cr: Abdul MD
// premium/swhdv4 — ek file: metadata + code feature (gabungan se engine7/plugins/premium/swhdv4.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "swhdv4",
  "command": [
    "swhdv4",
    "swhd4"
  ],
  "category": "premium",
  "desc": "Convert document/URL to image/video (HD, Heavy File Support, Ultra Fast & Zero Buffering)",
  "usage": ".swhdv4 [caption] ya .swhdv4 <link_tourl>",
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
module.exports = __hm.plugin("premium/swhdv4", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/swhdv4.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { exec } = require("child_process");
  const { promisify } = require("util");
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const axios = __hmDef(require("axios"));
  
  const execPromise = promisify(exec);
  
  const pluginConfig = {
    name: "swhdv4",
    alias: ["swhd4"],
    category: "premium",
    description: "Convert document/URL to image/video (HD, Heavy File Support, Ultra Fast & Zero Buffering)",
    usage: ".swhdv4 [caption] ya .swhdv4 <link_tourl>",
    example: "reply document ya meherbani kar ke Link dein tourl ke sath .swhdv4",
    isOwner: false,
    isPremium: true,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 10,
    isEnabled: true,
  };
  
  async function handler(m, { sock, text, command, prefix }) {
    const fullText = (text || m.text || '').trim();
    
    // Check karein kya input berupa Link/URL (Tourl se Catbox, Qu.ax, Uguu, Pone, wagera)
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const urlMatch = fullText.match(urlRegex);
  
    const hasMedia = m.isMedia || m.hasQuotedMedia || (m.quoted && m.quoted.mtype === 'documentMessage') || urlMatch;
  
    if (!hasMedia) {
      return await sock.sendMessage(
        m.chat,
        {
          text: `⚠️ *Format Ghalat*\n\n` +
                `Example 1 (Reply Document):\nReply document video/image ke sath caption \`${prefix || '.'}${command} [caption]\`\n\n` +
                `Example 2 (Istemal karein Link Tourl ke liye file >30MB):\n\`${prefix || '.'}${command} https://qu.ax/xxx.mp4 [caption]\``,
        },
        { quoted: m }
      );
    }
  
    await m.react('⏰');
  
    let inputPath = null;
    let outputPath = null;
  
    try {
      let buffer = null;
      let mimeType = '';
      let captionText = fullText;
  
      // --- OPTION A: INPUT BERUPA LINK / TOURL (Cocok ke liye File Bada >30MB) ---
      if (urlMatch) {
        const mediaUrl = urlMatch[0];
        captionText = fullText.replace(mediaUrl, '').trim();
  
        const time = Date.now();
        inputPath = path.join('.', `input_url_${time}`);
  
        // Download Stream seedha file mein temp ke liye menghemat RAM
        const response = await axios({
          method: 'get',
          url: mediaUrl,
          responseType: 'stream',
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
          },
          timeout: 120000 // Timeout 2 minute
        });
  
        const writer = fs.createWriteStream(inputPath);
        response.data.pipe(writer);
  
        await new Promise((resolve, reject) => {
          writer.on('finish', resolve);
          writer.on('error', reject);
        });
  
        mimeType = response.headers['content-type'] || '';
  
        // Tentukan mimetype ki bunyad par ekstensi agar se header nahi Complete
        if (!mimeType || mimeType.includes('octet-stream')) {
          if (mediaUrl.match(/\.(mp4|mkv|mov|avi|webm)/i)) mimeType = 'video/mp4';
          else if (mediaUrl.match(/\.(jpg|jpeg|png|webp)/i)) mimeType = 'image/jpeg';
        }
      } 
      // --- OPTION B: INPUT BERUPA REPLY / ATTACHMENT DOCUMENT (Default V1) ---
      else {
        buffer = m.isQuoted ? await m.quoted.download() : await m.download();
        
        mimeType = m.isQuoted 
          ? (m.quoted.mimetype || m.quoted.message?.documentMessage?.mimetype) 
          : (m.mimetype || m.message?.documentMessage?.mimetype);
  
        if (!mimeType) {
          throw new Error('Mimetype nahi mila se document.');
        }
      }
  
      // --- PROCESS VIDEO ---
      if (mimeType.startsWith('video/') || (inputPath && !mimeType.startsWith('image/'))) {
        const time = Date.now();
        if (!inputPath) {
          inputPath = path.join('.', `input_${time}.mp4`);
          fs.writeFileSync(inputPath, buffer);
        }
        
        outputPath = path.join('.', `output_${time}.mp4`);
  
        // Optimized FFmpeg V4: Faststart + Fragmented MP4 Streaming + Clean Metadata (-c copy 100% HD)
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
      } 
      // --- PROCESS Tasveer ---
      else if (mimeType.startsWith('image/')) {
        const imgBuffer = buffer || fs.readFileSync(inputPath);
        await sock.sendMessage(
          m.chat,
          {
            image: imgBuffer,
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
      console.error('[SWHDV4 ERROR]', err);
      await m.react('❌');
      await sock.sendMessage(
        m.chat,
        {
          text: `❌ *Nakaam convert document (V4)*\n\n> ${err.message}`,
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
