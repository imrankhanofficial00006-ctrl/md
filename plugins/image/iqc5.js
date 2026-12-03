// cr: Abdul MD
// canvas/iqc5 — ek file: metadata + code feature (gabungan se engine7/plugins/canvas/iqc5.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "iqc5",
  "command": [
    "iqc5",
    "qc5"
  ],
  "category": "image",
  "desc": "banayein Fake Quote iOS style baghair API eksternal.",
  "usage": ".iqc5 [text/reply]",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/canvas").split('\\').join('/')
module.exports = __hm.plugin("canvas/iqc5", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/iqc5.js'
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  const { createCanvas } = require("@napi-rs/canvas");
  
  const pluginConfig = {
      name: 'iqc5',
      alias: ['qc5'],
      category: 'image',
      description: 'Bana raha Fake Quote iOS style baghair API eksternal.',
      usage: '.iqc5 [text/reply]',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 2,
      isEnabled: true,
  };
  
  const WIDTH = 1080;
  const PAD = 56;
  const BG = '#f2f2f7';
  const BUBBLE = '#ffffff';
  const TEXT = '#111111';
  const MUTED = '#777777';
  const BLUE = '#0a84ff';
  
  function wrapText(ctx, text, maxWidth, font) {
      ctx.font = font;
      const words = String(text).trim().split(/\s+/);
      const lines = [];
      let line = '';
  
      for (const word of words) {
          const test = line ? `${line} ${word}` : word;
          if (ctx.measureText(test).width <= maxWidth) {
              line = test;
              continue;
          }
          if (line) lines.push(line);
          line = word;
      }
      if (line) lines.push(line);
      return lines.length ? lines : [''];
  }
  
  function roundedRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
  }
  
  function getClock() {
      return new Intl.DateTimeFormat('id-ID', {
          timeZone: 'Asia/Jakarta',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
      }).format(new Date()).replace('.', ':');
  }
  
  async function buildIqc(text) {
      const ctx0 = createCanvas(WIDTH, 900);
      const g = ctx0.getContext('2d');
      g.fillStyle = BG;
      g.fillRect(0, 0, WIDTH, 900);
  
      g.fillStyle = '#000000';
      g.font = 'bold 31px sans-serif';
      g.fillText('9:41', PAD, 54);
  
      g.font = 'bold 24px sans-serif';
      g.fillText('LTE', WIDTH - 150, 54);
      g.fillText('100%', WIDTH - 92, 54);
  
      const bubbleX = PAD;
      const bubbleY = 115;
      const bubbleW = WIDTH - PAD * 2;
      const textFont = '38px sans-serif';
      const lines = wrapText(g, text, bubbleW - 64, textFont);
      const lineHeight = 52;
      const bubbleH = Math.max(160, 86 + lines.length * lineHeight);
  
      g.fillStyle = BUBBLE;
      roundedRect(g, bubbleX, bubbleY, bubbleW, bubbleH, 38);
      g.fill();
  
      g.fillStyle = BLUE;
      g.font = 'bold 25px sans-serif';
      g.fillText('Abdul MD', bubbleX + 34, bubbleY + 46);
  
      g.fillStyle = TEXT;
      g.font = textFont;
      lines.forEach((line, i) => {
          g.fillText(line, bubbleX + 34, bubbleY + 104 + i * lineHeight);
      });
  
      const footerY = bubbleY + bubbleH - 26;
      g.fillStyle = MUTED;
      g.font = '23px sans-serif';
      const clock = getClock();
      g.fillText(clock, WIDTH - PAD - 105, footerY);
      g.fillText('✓✓', WIDTH - PAD - 54, footerY);
  
      return ctx0.toBuffer('image/png');
  }
  
  async function handler(m, { sock, text }) {
      const targetText = String(text || m.quoted?.text || '').trim();
  
      if (!targetText) {
          return m.reply(
              `💬 *FAKE QUOTE iOS*\n\n` +
              `Gunakan:\n` +
              `• ${m.prefix}iqc5 text aap\n` +
              `• Paigham ko reply karein text phir ${m.prefix}iqc\n\n` +
              `Feature ye working local baghair API eksternal.`,
          );
      }
  
      try {
          await m.react?.('⏳');
          const imageBuffer = await buildIqc(targetText);
          await sock.sendMessage(
              m.chat,
              { image: imageBuffer, mimetype: 'image/png', caption: '✨ IQC generated' },
              { quoted: m },
          );
          await m.react?.('✅');
      } catch (error) {
          console.error('[IQC Plugin Error]', error);
          await m.react?.('❌');
          await m.reply('❌ Nakaam bana raha IQC. Dobara koshish karein.');
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
