// cr: Abdul MD
// Port se 'plugin naya' (ocr.js) — logika & text output sama ke sath plugin asal; executed ke zariye lib/haimiya.js.
const S = require("../../lib/adapter/core.js")
const Tesseract = require('tesseract.js')

const handler = async (m, { sock, qmsg, mime, reply, usedPrefix, command }) => {
  const isImage = /image/.test(mime || "");

  if (!isImage) {
    return reply(
      `⚠️ *METHOD Istemal karein*\n\n` +
        `> Reply/bhejein tasveer ke sath \`${usedPrefix + command}\`\n\n` +
        `> Media jo supported: JPG, PNG, GIF, WEBP`
    );
  }

  // Reaction Load ho raha hai
  await sock.sendMessage(m.chat, { react: { text: "🕒", key: m.key } }).catch(() => null);

  try {
    const buffer = await qmsg.download().catch(() => null);

    if (!buffer || buffer.length === 0) {
      await sock.sendMessage(m.chat, { react: { text: "❌", key: m.key } }).catch(() => null);
      return reply(`❌ *Nakaam*\n\n> Nahi sakta hai downloading tasveer`);
    }

    const {
      data: { text: ocrText },
    } = await Tesseract.recognize(buffer, "eng", {});

    const extractedText = ocrText ? ocrText.trim() : "";

    if (!extractedText || extractedText.length === 0) {
      await sock.sendMessage(m.chat, { react: { text: "❌", key: m.key } }).catch(() => null);
      return reply(
        `❌ *Nahi Maujood hai Text*\n\n> Nahi maujood hai text jo Detected mein tasveer`
      );
    }

    // Reaction Kamyab
    await sock.sendMessage(m.chat, { react: { text: "✅", key: m.key } }).catch(() => null);

    const responseText =
      `📖 *OCR Nateeja*\n\n` +
      `╭┈┈⬡「 📝 *Text* 」\n` +
      `${extractedText
        .split("\n")
        .map((l) => `┃ ${l}`)
        .join("\n")}\n` +
      `╰┈┈┈┈┈┈┈┈⬡\n\n` +
      `> Total: ${extractedText.length} Character`;

    // Bhejein Nateeja ke sath ContextInfo Channel
    await sock.sendMessage(m.chat, {
      text: responseText,
      contextInfo: {
        isForwarded: true,
        forwardingScore: 9999,
        forwardedNewsletterMessageInfo: {
          newsletterName: global.namech || "Abdul MD Channel",
          newsletterJid: global.idch || "120363424132521336@newsletter"
        }
      }
    }, { quoted: m });

  } catch (e) {
    console.error("[OCR ERROR]", e);
    await sock.sendMessage(m.chat, { react: { text: "❌", key: m.key } }).catch(() => null);
    reply(`❌ Koi error aa gaya hai waqt processing OCR: ${e.message || e}`);
  }
};

handler.help = ["ocr (reply gambar)", "totext (reply Image)", "imagetotext (reply Image)", "readtext (reply gambar)"];
handler.tags = ["tools", "ai"];
handler.command = ["ocr", "totext", "imagetotext", "readtext"];
handler.limit = true;

module.exports = S.wrap(handler, {"category": "premium", "premium": true})
