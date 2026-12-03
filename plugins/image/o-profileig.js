// cr: Abdul MD
// canvas/profileig — ek file: metadata + code feature (gabungan se engine3/plugins/canvas/profileig.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "profileig",
  "command": [
    "profileig"
  ],
  "category": "image",
  "desc": "banayein canvas profile instagram",
  "usage": ".profileig <pengikut>|<mengikuti>|<postingan>|<username>|<bio>|<verif(true/false)>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/canvas").split('\\').join('/')
module.exports = __hm.plugin("canvas/profileig", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/profileig.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { uploadImage } = require("../../lib/ext/src/lib/haimiya-uploader.js");
  const { downloadMediaMessage } = require("@whiskeysockets/baileys");
  
  const pluginConfig = {
      name: "profileig",
      alias: ["profileig", "igprofile"],
      category: "image",
      description: "Bana raha canvas profile instagram",
      usage: ".profileig <pengikut>|<mengikuti>|<postingan>|<username>|<bio>|<verif(true/false)>",
      example: ".profileig 10M|1|150|jokowi|President RI|true",
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 2,
      isEnabled: true,
  };
  
  async function handler(m, { sock, text }) {
      if (!text) return m.reply(`Format ghalat hai!\n\n> Misaal: .profileig 10M|1|150|jokowi|President RI|true\n> \n> _Catatan: Reply tasveer ke liye banaya gaya Profile Photo._`);
      const [pengikut, mengikuti, postingan, username, bio, verif] = text.split("|").map(v => v.trim());
      if (!pengikut || !mengikuti || !postingan || !username || !bio || !verif) return m.reply(`Make sure karein sab argumen filled ke sath sahi, dipisah ke sath Sign |.`);
      
      let imgUrl = "";
      const isImage = m.type === "imageMessage" || (m.quoted && m.quoted.type === "imageMessage");
      
      await m.react("🕕");
      try {
          if (isImage) {
              const msg = m.quoted ? m.quoted : m;
              const buffer = await downloadMediaMessage(msg, "buffer", {}, { logger: console });
              imgUrl = await uploadImage(buffer);
          } else {
              try {
                  imgUrl = await sock.profilePictureUrl(m.sender, 'image');
              } catch (e) { globalThis.__haimiyaCatch?.(e);
                  // If user doesn't have a profile tasveer, provide a default URL
                  imgUrl = "https://i.ibb.co/3Fh9Q6M/blank-profile-picture.png";
              }
          }
          
          const url = `https://kyzznekoo.zone.id/api/canvas/profileig?url=${encodeURIComponent(imgUrl)}&pengikut=${encodeURIComponent(pengikut)}&mengikuti=${encodeURIComponent(mengikuti)}&postingan=${encodeURIComponent(postingan)}&username=${encodeURIComponent(username)}&bio=${encodeURIComponent(bio)}&verif=${encodeURIComponent(verif)}`;
          
          const res = await axios.get(url, {
              responseType: 'arraybuffer',
              headers: {
                  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36",
                  "Content-Type": "application/json"
              }
          });
          
          await sock.sendMessage(m.chat, { image: Buffer.from(res.data), caption: "✅ Kamyab bana raha profile IG" }, { quoted: m });
          await m.react("✅");
      } catch (e) { globalThis.__haimiyaCatch?.(e);
          console.error("[ProfileIG Error]", e);
          await m.react("❌");
          m.reply(te(m.prefix, m.command, m.pushName));
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
