// cr: Abdul MD
// tools/pushch — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "pushch",
    "pushsaluran",
    "pushchannel"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature pushch",
  "usage": ".pushch <teks / reply media>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/tools/pushch", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/pushch.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  let handler = async (m, { conn, args, text }) => {
      let q = m.quoted ? m.quoted : m;
      let mime = (q.msg || q).mimetype || '';
      let targetChannel = global.saluran || args[0];
  
      if (!targetChannel) return m.reply("⚠️ Target Channel / channel WhatsApp abhi nahi dikonfigurasi mein config.js");
  
      try {
          await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
  
          if (mime) {
              let media = await q.download();
              if (/image/.test(mime)) {
                  await conn.sendMessage(targetChannel, { image: media, caption: text || '' });
              } else if (/video/.test(mime)) {
                  await conn.sendMessage(targetChannel, { video: media, caption: text || '' });
              } else if (/audio/.test(mime)) {
                  await conn.sendMessage(targetChannel, { audio: media, mimetype: 'audio/mp4' });
              } else {
                  await conn.sendMessage(targetChannel, { document: media, mimetype: mime, fileName: 'file' });
              }
          } else if (text) {
              await conn.sendMessage(targetChannel, { text: text });
          } else {
              return m.reply("⚠️ Bhejein / reply paigham ya media jo chahte hain dipush ke Channel!");
          }
  
          m.reply("✅ Paigham kamyab dipush ke Channel WhatsApp!");
          await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
      } catch (e) {
          m.reply(`❌ Nakaam push ke Channel: ${e.message}`);
      }
  };
  
  handler.help = ['pushch <teks / reply media>'];
  handler.tags = ['tools'];
  handler.command = /^(pushch|pushsaluran|pushchannel)$/i;
  handler.owner = true;
  
  handler.limit = 1;
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
