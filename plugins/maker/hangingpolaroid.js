// cr: Abdul MD
// maker/hangingpolaroid — ek file: metadata + code feature (gabungan se engine7/plugins/maker/hangingpolaroid.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "hangingpolaroid",
  "command": [
    "hangingpolaroid",
    "polaroid2",
    "pola",
    "bingkai",
    "frame"
  ],
  "category": "maker",
  "desc": "banayein Photo bingkai Polaroid gantung jo automatic menyesuaikan Size Photo asli (Responsive pure SVG)",
  "usage": ".pola (Send karein/Reply Photo)",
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
module.exports = __hm.plugin("maker/hangingpolaroid", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/hangingpolaroid.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const sharp = __hmDef(require("sharp"));
  
  const pluginConfig = {
    name: 'hangingpolaroid',
    alias: ['polaroid2', 'pola', 'bingkai', 'frame'],
    category: 'maker',
    description: 'Bana raha Photo bingkai Polaroid gantung jo automatic menyesuaikan Size Photo asli (Responsive pure SVG)',
    usage: '.pola (Bhejein/Reply Photo)',
    example: '.pola',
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
  
  // Function Generator Frame Polaroid Dinamis (Pure SVG)
  function createResponsivePolaroidSVG(
    canvasWidth, canvasHeight, 
    photoWidth, photoHeight, 
    pX, pY, // Koordinat Top/Left Photo
    paddTop, paddSides, paddBot // Padding Paper Polaroid
  ) {
    
    // Calculate karein Dimensi Paper Polaroid ki bunyad par Size Photo asli
    const paperWidth = photoWidth + (paddSides * 2);
    const paperHeight = photoHeight + paddTop + paddBot;
    
    // Calculate karein Koordinat Paper (Middle canvas)
    const paperX = Math.round((canvasWidth - paperWidth) / 2);
    const paperY = pY - paddTop; // Started exact upar Photo
  
    // Calculate karein Koordinat Rope & Nail
    const spikeX = Math.round(canvasWidth / 2);
    const spikeY = Math.round(canvasHeight * 0.1); // Nail mein 10% ooncha canvas
  
    const ropeLeftX = paperX + Math.round(paddSides / 2);
    const ropeRightX = paperX + paperWidth - Math.round(paddSides / 2);
  
    return Buffer.from(`
      <svg width="${canvasWidth}" height="${canvasHeight}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <!-- Masking ke liye Melubangi Kotak Foto -->
          <mask id="polaroid-mask">
            <rect width="${canvasWidth}" height="${canvasHeight}" fill="white" />
            <!-- Bagian jo banaya gaya transparan (Bolong) -->
            <rect x="${pX}" y="${pY}" width="${photoWidth}" height="${photoHeight}" fill="black" />
          </mask>
  
          <!-- Drop Shadow Bingkai Polaroid -->
          <filter id="shadow" x="-10%" y="-10%" width="130%" height="130%">
            <feDropShadow dx="10" dy="15" stdDeviation="10" flood-color="#000000" flood-opacity="0.5"/>
          </filter>
        </defs>
  
        <!-- 1. TALI & PAKU DINDING (Garis Vektor Dinamis) -->
        <g>
          <!-- Tali Kiri & Kanan (Mengarah ke kertas dinamis) -->
          <line x1="${spikeX}" y1="${spikeY}" x2="${ropeLeftX}" y2="${pY}" stroke="#dddddd" stroke-width="2.5" />
          <line x1="${spikeX}" y1="${spikeY}" x2="${ropeRightX}" y2="${pY}" stroke="#eeeeee" stroke-width="2" />
          
          <!-- Pin / Paku Dinding (Lingkaran 3D) -->
          <circle cx="${spikeX}" cy="${spikeY}" r="14" fill="#cfcfcf" filter="drop-shadow(2px 4px 5px rgba(0,0,0,0.4))" />
          <circle cx="${spikeX}" cy="${spikeY}" r="8" fill="#ffffff" />
          <circle cx="${spikeX - 2}" cy="${spikeY - 2}" r="3" fill="#ffffff" opacity="0.9" />
        </g>
  
        <!-- 2. BINGKAI POLAROID Bunyadi (Punya Masking & Shadow) -->
        <g mask="url(#polaroid-mask)" filter="url(#shadow)">
          <!-- Kertas Bunyadi Polaroid Vintage Krem / Off-White -->
          <rect x="${paperX}" y="${paperY}" width="${paperWidth}" height="${paperHeight}" fill="#f6f3eb" rx="5" />
          
          <!-- Detail Bevel / Garis Lipatan Bingkai -->
          <rect x="${pX - 5}" y="${pY - 5}" width="${photoWidth + 10}" height="${photoHeight + 10}" fill="#e2decb" rx="2" />
          <rect x="${pX}" y="${pY}" width="${photoWidth}" height="${photoHeight}" fill="#f6f3eb" />
        </g>
  
        <!-- 3. DETAIL BEVEL / SHADOW BAGIAN Mein BINGKAI -->
        <!-- Inner shadow agar foto kelihatan "mengintip" -->
        <rect x="${pX}" y="${pY}" width="${photoWidth}" height="15" fill="#000000" opacity="0.25" />
        <rect x="${pX}" y="${pY}" width="15" height="${photoHeight}" fill="#000000" opacity="0.2" />
      </svg>
    `);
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
      await m.react('🖼️');
  
      const inputBuffer = await targetToDownload.download();
      if (!inputBuffer) throw new Error('Download karne mein nakami hui Photo.');
  
      // 1. Lein Dimensi Photo Asli User
      const metadata = await sharp(inputBuffer).metadata();
      const origW = metadata.width;
      const origH = metadata.height;
      
      // Tentukan Batasan Dimensi Photo mein Canvas agar nahi kekecilan/kebesaran
      // (Example Max chauda Photo 500px, ya Max ooncha Photo 600px)
      const MAX_PHOTO_W = 500;
      const MAX_PHOTO_H = 600;
      
      // Calculate karein Ratio & Tentukan Size End Photo mein Canvas
      let targetPhotoW, targetPhotoH;
      const ratio = Math.min(MAX_PHOTO_W / origW, MAX_PHOTO_H / origH);
      targetPhotoW = Math.round(origW * ratio);
      targetPhotoH = Math.round(origH * ratio);
  
      // Tentukan Padding Polaroid (Proposional)
      const paddingSides = Math.round(targetPhotoW * 0.1); // Padding left right 10% chauda Photo
      const paddingTop = paddingSides; 
      const paddingBottom = Math.round(targetPhotoH * 0.2); // Part neeche zyada chauda
  
      // 2. Tentukan Dimensi Canvas (Zyada bada se Paper dinamis)
      const canvasWidth = targetPhotoW + (paddingSides * 2) + 200; // Dein Space left right
      const canvasHeight = targetPhotoH + paddingTop + paddingBottom + 300; // Dein Space Rope/Nail
  
      // Calculate karein Koordinat Middle ke liye menaruh Photo
      const pX = Math.round((canvasWidth - targetPhotoW) / 2);
      const pY = Math.round((canvasHeight - targetPhotoH) / 1.7); // Thora neeche middle agar maujood hai Space Nail
  
      // 3. Latar Peeche Blur Estetik (Menyesuaikan Canvas Dinamis)
      const backgroundBlur = await sharp(inputBuffer)
        .resize(canvasWidth, canvasHeight, { fit: 'cover' })
        .blur(25) // Blur pekat
        .modulate({ brightness: 0.5, saturation: 1.1 }) // Gelapkan dikit
        .toBuffer();
  
      // 4. Tabdeel karein Size Photo User (IMPORTANT: Mat mein-crop, biarkan proporsional)
      const resizedUserPhoto = await sharp(inputBuffer)
        .resize(targetPhotoW, targetPhotoH, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .modulate({ brightness: 0.98, saturation: 1.05 })
        .toBuffer();
  
      // 5. Generate Overlay Bingkai SVG Dinamis
      const polaroidFrameSVG = createResponsivePolaroidSVG(
        canvasWidth, canvasHeight, 
        targetPhotoW, targetPhotoH, 
        pX, pY, 
        paddingTop, paddingSides, paddingBottom
      );
  
      // 6. Komposisi Layering
      const processedBuffer = await sharp(backgroundBlur)
        .composite([
          // Layer 1: Photo User (Mein-set exact mein back lubang bingkai dinamis)
          { input: resizedUserPhoto, top: pY, left: pX },
          // Layer 2: Overlay Frame Polaroid Responsif, Nail, & Rope
          { input: polaroidFrameSVG, top: 0, left: 0 }
        ])
        .jpeg({ quality: 95 })
        .toBuffer();
  
      await sock.sendMessage(
        m.chat,
        { image: processedBuffer, caption: '🖼️ *Responsive Hanging Polaroid Frame*' },
        { quoted: m }
      );
  
      await m.react('✅');
  
    } catch (err) {
      console.error('[HANGING POLAROID ERROR]', err);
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
