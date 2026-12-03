// cr: Abdul MD
// maker/cinematic — ek file: metadata + code feature (gabungan se engine7/plugins/maker/cinematic.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "cinematic",
  "command": [
    "moody",
    "darktone",
    "nighttone",
    "filterdark",
    "flashmood"
  ],
  "category": "maker",
  "desc": "Change Photo normal ban gaya Cinematic Dark Retro Flash Tone presisi",
  "usage": ".cinematic (Send karein/Reply Photo)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/cinematic", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/cinematic.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const sharp = __hmDef(require("sharp"));
  
  const pluginConfig = {
    name: 'cinematic',
    alias: ['moody', 'darktone', 'nighttone', 'filterdark', 'flashmood'],
    category: 'maker',
    description: 'Change Photo normal ban gaya Cinematic Dark Retro Flash Tone presisi',
    usage: '.cinematic (Bhejein/Reply Photo)',
    example: '.cinematic',
    isEnabled: true,
  };
  
  function getMediaMessageAndMime(m) {
    const target = m.isQuoted ? m.quoted : m;
    const msg = target?.message || target;
  
    const viewOnceMsg = msg?.viewOnceMessage?.message || msg?.viewOnceMessageV2?.message || msg?.viewOnceMessageV2Extension?.message;
    const actualMsg = viewOnceMsg || msg;
  
    const imageMsg = actualMsg?.imageMessage;
    const docMsg = actualMsg?.documentMessage || actualMsg?.documentWithCaptionMessage?.message?.documentMessage;
  
    let mimeType = imageMsg?.mimetype || docMsg?.mimetype || target?.mimetype;
  
    return {
      isImage: Boolean(mimeType && mimeType.startsWith('image/')),
      targetToDownload: target
    };
  }
  
  async function handler(m, { sock, prefix, command }) {
    const { isImage, targetToDownload } = getMediaMessageAndMime(m);
  
    if (!((m.isMedia || m.hasQuotedMedia) && isImage)) {
      return await sock.sendMessage(
        m.chat,
        { text: `⚠️ *Format Ghalat!*\n\n> Reply karein/Photo bhejein ke sath type karein *${prefix || '.'}${command}*` },
        { quoted: m }
      );
    }
  
    try {
      await m.react('🎞️');
  
      const inputBuffer = await targetToDownload.download();
      if (!inputBuffer) throw new Error('Download karne mein nakami hui Photo.');
  
      const metadata = await sharp(inputBuffer).metadata();
      const width = metadata.width || 800;
      const height = metadata.height || 1200;
  
      // 1. Film Grain Overlay (Simulasi bintik Camera analog 35mm / CCD)
      const filmGrainSvg = Buffer.from(`
        <svg width="${width}" height="${height}">
          <filter id="noise">
            <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch"/>
            <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.07 0"/>
          </filter>
          <rect width="${width}" height="${height}" filter="url(#noise)" />
        </svg>
      `);
  
      // 2. Smooth Vignette Ultra (Penyebaran Shadow Angle jo pekat lekin menyatu)
      const smoothVignetteSvg = Buffer.from(`
        <svg width="${width}" height="${height}">
          <defs>
            <radialGradient id="vignette" cx="50%" cy="50%" r="65%" fx="50%" fy="50%">
              <stop offset="30%" stop-color="#000000" stop-opacity="0" />
              <stop offset="75%" stop-color="#000000" stop-opacity="0.35" />
              <stop offset="100%" stop-color="#000000" stop-opacity="0.75" />
            </radialGradient>
          </defs>
          <rect width="${width}" height="${height}" fill="url(#vignette)" />
        </svg>
      `);
  
      // 3. Amber/Warm Tint Overlay (Effect Color halka garam Lamp night / flash retro)
      const warmAmberTintSvg = Buffer.from(`
        <svg width="${width}" height="${height}">
          <rect width="${width}" height="${height}" fill="#ffaa33" opacity="0.06" />
        </svg>
      `);
  
      // Process Layering & Adjustment Color
      const processedBuffer = await sharp(inputBuffer)
        .sharpen({ sigma: 1.2 }) // Memperjelas tekstur Clothes & Face
        .modulate({
          brightness: 0.88, // Menggelapkan nuansa keseluruhan taur par smooth
          saturation: 1.20, // ON kar raha hai Color Leather & object
        })
        .linear(1.35, -25) // High Contrast + Deep Crushed Shadow (Area Black toh pekat bohot)
        .composite([
          { input: warmAmberTintSvg, blend: 'over' },
          { input: smoothVignetteSvg, blend: 'over' },
          { input: filmGrainSvg, blend: 'over' }
        ])
        .jpeg({ quality: 95 })
        .toBuffer();
  
      await sock.sendMessage(
        m.chat,
        { image: processedBuffer, caption: '✨ *Retro Night Flash Tone*' },
        { quoted: m }
      );
  
      await m.react('✅');
  
    } catch (err) {
      console.error('[CINEMATIC ERROR]', err);
      await m.react('❌');
      await sock.sendMessage(
        m.chat,
        { text: `❌ *Process karne mein nakami hui tasveer:* ${err.message}` },
        { quoted: m }
      );
    }
  }
  
  const __hmDefault = { config: pluginConfig, handler };
  
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
