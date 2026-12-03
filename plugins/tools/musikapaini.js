// cr: Abdul MD
// tools/musikapaini — ek file: metadata + code feature (gabungan se engine3/plugins/tools/musikapaini.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "musikapaini",
  "command": [
    "musikapaini",
    "recognizemusic",
    "mai"
  ],
  "category": "tools",
  "desc": "Identifikasi Music se audio",
  "usage": ".musikapaini (reply audio)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 20,
  "energi": 2,
  "needs": {
    "apikeys": [
      "neoxr"
    ],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/musikapaini", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/musikapaini.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const FormData = __hmDef(require("form-data"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const { downloadMediaMessage } = require("../../lib/ext/src/lib/baileys.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const haimiyaApi = __hmDef(require("../../lib/ext/src/lib/haimiya-apimanager.js"));
  const { saluranCtx } = require("../../lib/ext/src/lib/haimiya-context.js");
  
  const pluginConfig = {
    name: "musikapaini",
    alias: ["whatmusic", "shazam", "recognizemusic", "mai"],
    category: "tools",
    description: "Identifikasi gana se audio",
    usage: ".musikapaini (reply audio)",
    example: ".musikapaini",
    cooldown: 20,
    energi: 2,
    isEnabled: true,
  };
  
  async function uploadTo0x0(buffer, filename) {
    const form = new FormData();
    form.append("file", buffer, {
      filename,
      contentType: "application/octet-stream",
    });
  
    const res = await axios.post(
      "https://c.termai.cc/api/upload?key=AIzaBj7z2z3xBjsk",
      form,
      {
        headers: form.getHeaders(),
        timeout: 60000,
      },
    );
  
    if (!res.data?.status ? res.data.path : "") throw new Error("Upload nakaam");
    return res.data;
  }
  
  async function handler(m, { sock }) {
    let audioBuffer = null;
    let filename = "audio.mp3";
  
    if (m.quoted?.message) {
      const quotedMsg = m.quoted.message;
      const audioMsg = quotedMsg.audioMessage || quotedMsg.documentMessage;
  
      if (audioMsg) {
        try {
          audioBuffer = await downloadMediaMessage(
            { key: m.quoted.key, message: quotedMsg },
            "buffer",
            {},
          );
          filename = audioMsg.fileName || "audio.mp3";
        } catch {}
      }
    }
  
    if (!audioBuffer && m.message) {
      const audioMsg = m.message.audioMessage || m.message.documentMessage;
      if (audioMsg) {
        try {
          audioBuffer = await m.download();
          filename = audioMsg.fileName || "audio.mp3";
        } catch {}
      }
    }
  
    if (!audioBuffer) {
      return m.reply(
        `🎵 *ᴍᴜsɪᴋ ᴀᴘᴀ ɪɴɪ?*\n\n` +
          `> Identifikasi gana se audio\n\n` +
          `*Istemal ka tareeqa:*\n` +
          `> Reply audio ke sath \`${m.prefix}musikapaini\`\n` +
          `> Ya bhejein audio + caption command`,
      );
    }
  
    m.react("🎵");
  
    try {
      await m.reply("🕕 *ᴍᴇɴɢᴜᴘʟᴏᴀᴅ...*\n\n> Mengupload audio...");
  
      const audioUrl = await uploadTo0x0(audioBuffer, filename);
  
      await m.reply("🔍 *ᴍᴇɴɢɪᴅᴇɴᴛɪꜰɪᴋᴀsɪ...*\n\n> Search kar raha hai info Song...");
  
      const data = await haimiyaApi.neoxr.whatMusic(
        {
          url: audioUrl,
          apikey: config.APIkey?.neoxr || '',
        },
        {
          timeout: 60000,
        },
      );
  
      if (!data?.status || !data?.data) {
        m.react("❌");
        return m.reply("❌ *ɢᴀɢᴀʟ*\n\n> Song nahi recognized ya API error");
      }
  
      const music = data.data;
      const links = music.links || {};
  
      let text = `🎵 *ʟᴀɢᴜ ᴅɪᴛᴇᴍᴜᴋᴀɴ!*\n\n`;
      text += `╭┈┈⬡「 📋 *ɪɴꜰᴏ* 」\n`;
      text += `┃ 🎶 Title: ${music.title || "-"}\n`;
      text += `┃ 👤 Artist: ${music.artist || "-"}\n`;
      text += `┃ 💿 Album: ${music.album || "-"}\n`;
      text += `┃ 📅 Release: ${music.release || "-"}\n`;
      text += `╰┈┈┈┈┈┈┈┈⬡\n\n`;
  
      const buttons = [];
  
      if (links.spotify?.track?.id) {
        buttons.push({
          name: "cta_url",
          buttonParamsJson: JSON.stringify({
            display_text: "🎧 Spotify",
            url: `https://open.spotify.com/track/${links.spotify.track.id}`,
          }),
        });
      }
  
      if (links.youtube?.vid) {
        buttons.push({
          name: "cta_url",
          buttonParamsJson: JSON.stringify({
            display_text: "▶️ YouTube",
            url: `https://youtube.com/watch?v=${links.youtube.vid}`,
          }),
        });
      }
  
      if (links.deezer?.track?.id) {
        buttons.push({
          name: "cta_url",
          buttonParamsJson: JSON.stringify({
            display_text: "🎵 Deezer",
            url: `https://deezer.com/track/${links.deezer.track.id}`,
          }),
        });
      }
  
      const msgContent = {
        text,
        footer: "🎵 Music Recognition",
        contextInfo: saluranCtx(),
      };
  
      if (buttons.length > 0) {
        msgContent.interactiveButtons = buttons;
      }
  
      await sock.sendMessage(m.chat, msgContent, { quoted: m });
  
      m.react("✅");
    } catch (error) {
      m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
