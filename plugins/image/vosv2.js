// cr: Abdul MD
// canvas/vosv2 — ek file: metadata + code feature (gabungan se engine4/plugins/canvas/vosv2.js)
const __hm = require("../../lib/adapter/e4.js")
const __meta = {
  "name": "vosv2",
  "command": [
    "vosv2",
    "vos2"
  ],
  "category": "image",
  "desc": "banayein Image Quotes Theme Windows Media Player HD baghair Name aur Photo Profile.",
  "usage": ".vosv2 fill karein Quotes",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/canvas").split('\\').join('/')
module.exports = __hm.plugin("canvas/vosv2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/vosv2.js'
  const __hmExports = {};
  const { createCanvas, loadImage } = require("@napi-rs/canvas");
  const { readFile } = require("node:fs/promises");
  const { join } = require("node:path");
  const { GlobalFonts } = require("@napi-rs/canvas");
  
  const EMOJI_FONT = join(process.cwd(), 'assets', 'fonts', 'NotoColorEmoji.ttf');
  try { GlobalFonts.registerFromPath(EMOJI_FONT, 'Noto Color Emoji'); } catch (_) {}
  
  // Render emoji as real images (WEmoji/Apple-style) so they do not become □.
  const EMOJI_JSON_URL = 'https://media.githubusercontent.com/media/Ditzzx-vibecoder/entahlah/main/emoji-apple.json';
  let emojiMap = null;
  let emojiLoadPromise = null;
  
  function emojiToUnicode(emoji) {
    return [...emoji].map(c => c.codePointAt(0).toString(16)).join('-');
  }
  
  async function loadEmojiMap() {
    if (emojiMap) return emojiMap;
    if (emojiLoadPromise) return emojiLoadPromise;
    emojiLoadPromise = (async () => {
      const axios = (await import('axios')).default;
      const res = await axios.get(EMOJI_JSON_URL, {
        responseType: 'arraybuffer',
        headers: { 'User-Agent': 'Mozilla/5.0' },
        maxRedirects: 5,
        timeout: 15000,
      });
      emojiMap = JSON.parse(Buffer.from(res.data).toString('utf-8'));
      return emojiMap;
    })();
    try { return await emojiLoadPromise; } catch (e) { emojiLoadPromise = null; throw e; }
  }
  
  function isEmojiSegment(segment) {
    return /\p{Extended_Pictographic}|\p{Emoji_Presentation}/u.test(segment);
  }
  
  function graphemes(text) {
    if (typeof Intl !== 'undefined' && Intl.Segmenter) {
      return [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(String(text))].map(x => x.segment);
    }
    return [...String(text)];
  }
  
  async function getEmojiImage(emoji) {
    const map = await loadEmojiMap();
    const base = emojiToUnicode(emoji);
    const variants = [base, base.replace(/-fe0f/g, ''), base.toUpperCase(), base.replace(/-fe0f/g, '').toUpperCase()];
    for (const v of variants) {
      if (map[v]) return loadImage(Buffer.from(map[v], 'base64'));
    }
    return null;
  }
  
  async function measureMixed(ctx, text, fontSize) {
    const parts = graphemes(text);
    let width = 0;
    for (const part of parts) {
      if (isEmojiSegment(part)) width += fontSize * 1.05;
      else width += ctx.measureText(part).width;
    }
    return width;
  }
  
  async function drawMixedText(ctx, text, x, y, fontSize) {
    const parts = graphemes(text);
    let currentX = x;
    ctx.textBaseline = 'middle';
    for (const part of parts) {
      if (isEmojiSegment(part)) {
        const size = fontSize * 1.05;
        const img = await getEmojiImage(part);
        if (img) {
          ctx.drawImage(img, currentX, y - size / 2, size, size);
        } else {
          ctx.fillText(part, currentX, y);
        }
        currentX += size;
      } else {
        ctx.fillText(part, currentX, y);
        currentX += ctx.measureText(part).width;
      }
    }
    return currentX;
  }
  
  const pluginConfig = {
    name: 'vosv2',
    alias: ['vos2'],
    category: 'image',
    description: 'Bana raha tasveer Quotes Theme Windows Media Player HD baghair naam aur Photo Profile.',
    usage: '.vosv2 fill karein Quotes',
    example: '.vosv2 Mat Surrender, lagatar melangkah!',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  const TEMPLATE = join(process.cwd(), 'assets', 'vosv2-template.jpg');
  const W = 886;
  const H = 1536;
  
  let templateCache = null;
  
  async function getTemplate() {
    if (!templateCache) templateCache = await readFile(TEMPLATE);
    return templateCache;
  }
  
  async function wrapText(ctx, text, maxWidth, fontSize) {
    const paragraphs = String(text || '').split(/\n/);
    const lines = [];
  
    for (const paragraph of paragraphs) {
      const words = paragraph.trim().split(/\s+/).filter(Boolean);
      if (!words.length) {
        lines.push('');
        continue;
      }
  
      let line = '';
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (await measureMixed(ctx, test, fontSize) <= maxWidth) {
          line = test;
          continue;
        }
  
        if (line) lines.push(line);
        line = '';
  
        // Break long words by grapheme so emoji stay intact.
        for (const ch of graphemes(word)) {
          const part = line + ch;
          if (!line || await measureMixed(ctx, part, fontSize) <= maxWidth) {
            line = part;
          } else {
            lines.push(line);
            line = ch;
          }
        }
      }
      if (line) lines.push(line);
    }
  
    return lines.length ? lines : [''];
  }
  
  async function fitQuote(ctx, quote) {
    const maxWidth = 390;
    const maxHeight = 370;
  
    for (let size = 78; size >= 34; size -= 2) {
      ctx.font = `700 ${size}px Arial, sans-serif`;
      const lines = await wrapText(ctx, quote, maxWidth, size);
      const lineHeight = Math.round(size * 1.18);
      if (lines.length * lineHeight <= maxHeight) {
        return { size, lines, lineHeight };
      }
    }
  
    ctx.font = '700 34px Arial, sans-serif';
    return {
      size: 34,
      lines: await wrapText(ctx, quote, maxWidth, 34),
      lineHeight: 40,
    };
  }
  
  async function drawVosv2(quote) {
    const canvas = createCanvas(W, H);
    const ctx = canvas.getContext('2d');
    const template = await loadImage(await getTemplate());
  
    // Use the supplied reference image as the actual VOSV2 design.
    ctx.drawImage(template, 0, 0, W, H);
  
    const fitted = await fitQuote(ctx, quote);
    ctx.fillStyle = '#050505';
    ctx.font = `700 ${fitted.size}px Arial, sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
  
    // Text position matches the sample: left side of the white player panel.
    const x = 120;
    const areaY = 655;
    const areaH = 275;
    const total = fitted.lines.length * fitted.lineHeight;
    let y = areaY + areaH / 2 - total / 2 + fitted.lineHeight / 2;
  
    for (const line of fitted.lines) {
      await drawMixedText(ctx, line, x, y, fitted.size);
      y += fitted.lineHeight;
    }
  
    return canvas.encode('png');
  }
  
  async function handler(m, { sock, text }) {
    const quote = String(text || '').trim();
    if (!quote) {
      return m.reply(
        `🖼️ *VOSV2 HD*\n\n` +
        `Banayein tasveer Quotes ke sath Theme Windows Media Player.\n\n` +
        `*Format:*\n> ${m.prefix}vosv2 fill karein Quotes\n\n` +
        `*Misaal:*\n> ${m.prefix}vosv2 Mat Surrender, lagatar melangkah!\n\n` +
        `_Tidak use kar raha hai naam ya Profile Photo._`
      );
    }
  
    if (quote.length > 500) {
      return m.reply('❌ Word-katanya bohot lamba hai. Max 500 Character agar Fixed clear mein tasveer.');
    }
  
    await m.react('🕕');
    try {
      const result = await drawVosv2(quote);
      await sock.sendMedia(m.chat, result, null, m, { type: 'image' });
      await m.react('✅');
    } catch (error) {
      console.error('[VOSV2] Error:', error?.stack || error);
      await m.react('❌');
      await m.reply('❌ Nakaam bana raha tasveer VOSV2. Koshish karein dobara thora.');
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
