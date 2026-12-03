// cr: Abdul MD
// maker/maker-faketele — ek file: metadata + code feature (gabungan se engine2/plugins/maker/maker-faketele.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "faketele",
    "faketelegram"
  ],
  "category": "maker",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature faketele (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/maker-faketele", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/maker-faketele.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  /**
 ‎✧ Name   : fake tele profile 
 ‎✧ Creator   : Abdul MD
 ‎✧ Category : Canvas
 ‎✧ Link Source : https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d
  ‎**/
  
  const { createCanvas, loadImage, GlobalFonts } = require("@napi-rs/canvas");
  const { writeFile, mkdir } = require("node:fs/promises");
  const { existsSync, unlinkSync } = require("node:fs");
  const { join } = require("node:path");
  const axios = __hmDef(require("axios"));
  
  let fontBufferCache = null;
  let fontRegistered = false;
  const FONT_NAME = 'TeleRobotoMono';
  
  let handler = async (m, { conn, text, command, usedPrefix }) => {
      let q = m.quoted ? m.quoted : m;
      let mime = (q.msg || q).mimetype || '';
  
      if (!/image/.test(mime)) {
          return m.reply(`*Format Ghalat!*\n\nPlease reply/bhejein tasveer ke liye Profile Photo (PP) phir daalein text format:\n\n*Misaal:* ${usedPrefix + command} Naam | Number HP | Bio | Username`);
      }
  
      if (!text) {
          return m.reply(`*Format Text Khali!*\n\nUsage Example:\n${usedPrefix + command} Naam | Number HP | Bio | Username`);
      }
  
      let [namaInput, ponselInput, bioInput, userInput] = text.split('|').map(v => v ? v.trim() : '');
  
      if (!namaInput || !ponselInput || !bioInput || !userInput) {
          return m.reply(`*Sab Input Fill karna lazmi hai!*\n\nFormat Complete:\n${usedPrefix + command} Naam | Number HP | Bio | Username`);
      }
  
      try {
          await m.reply("⏳ Processing Fake Telegram Profile...");
  
          let ppBuffer = await q.download();
  
          const ASSETS_DIR = join(process.cwd(), 'assets', 'faketele');
          const BG_LOCAL = join(ASSETS_DIR, 'bg_tele.png');
          const TMP_DIR = join(process.cwd(), 'tmp');
  
          const TTF_URL = 'https://cdn.jsdelivr.net/fontsource/fonts/roboto-mono@latest/latin-700-normal.ttf';
          const BG_URL = 'https://raw.githubusercontent.com/ryyntwx/Image-rinn/refs/heads/main/c8ac4ffc-618c-411c-b36c-45c06c7e5a5e.png';
  
          await mkdir(ASSETS_DIR, { recursive: true });
          await mkdir(TMP_DIR, { recursive: true });
  
          if (!fontRegistered) {
              try {
                  if (!fontBufferCache) {
                      const fontRes = await axios.get(TTF_URL, {
                          responseType: 'arraybuffer',
                          headers: { 'User-Agent': 'Mozilla/5.0' }
                      });
                      fontBufferCache = Buffer.from(fontRes.data);
                  }
                  
                  fontRegistered = GlobalFonts.register(fontBufferCache, FONT_NAME);
              } catch (errFont) {
                  console.error("Nakaam load font, use kar raha hai fallback system font:", errFont.message);
              }
          }
  
          const fontFamily = fontRegistered ? FONT_NAME : 'sans-serif';
  
          if (!existsSync(BG_LOCAL)) {
              const bgRes = await axios.get(BG_URL, { 
                  responseType: 'arraybuffer', 
                  headers: { 'User-Agent': 'Mozilla/5.0' } 
              });
              await writeFile(BG_LOCAL, Buffer.from(bgRes.data));
          }
  
          const bgImg = await loadImage(BG_LOCAL);
          const ppImg = await loadImage(ppBuffer);
  
          const canvas = createCanvas(bgImg.width, bgImg.height);
          const ctx = canvas.getContext('2d');
  
          ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
  
          let nama = namaInput;
          let ponsel = ponselInput;
          let bio = bioInput;
          let username = userInput.startsWith('@') ? userInput : '@' + userInput;
  
          const config = {
              pp: { x: 571, y: 244, r: 137 },
              nama: { y: 448, size: 50 },
              ponsel: { x: 80, y: 883, size: 35 },
              bio: { x: 83, y: 996, size: 36 },
              username: { x: 83, y: 1143, size: 38 }
          };
  
          // Pp Size chota
          ctx.save();
          ctx.beginPath();
          ctx.arc(config.pp.x, config.pp.y, config.pp.r, 0, Math.PI * 2, true);
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(ppImg, config.pp.x - config.pp.r, config.pp.y - config.pp.r, config.pp.r * 2, config.pp.r * 2);
          ctx.restore();
  
          // naam
          ctx.fillStyle = '#FFFFFF';
          ctx.font = `bold ${config.nama.size}px ${fontFamily}`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(nama, canvas.width / 2, config.nama.y);
  
          // number hp
          ctx.textAlign = 'left';
          ctx.font = `${config.ponsel.size}px ${fontFamily}`;
          ctx.fillText(ponsel, config.ponsel.x, config.ponsel.y);
  
          // bio
          ctx.font = `${config.bio.size}px ${fontFamily}`;
          ctx.fillText(bio, config.bio.x, config.bio.y);
  
          // usernamee
          ctx.font = `${config.username.size}px ${fontFamily}`;
          ctx.fillText(username, config.username.x, config.username.y);
  
          const outPath = join(TMP_DIR, `faketele-${Date.now()}.png`);
          await writeFile(outPath, await canvas.encode('png'));
  
          await conn.sendFile(m.chat, outPath, 'faketele.png', `— *FAKE TELEGRAM PROFILE* —\n\n👤 *Naam:* ${nama}\n📞 *Mobile Phone:* ${ponsel}\n📝 *Bio:* ${bio}\n🏷️ *User:* ${username}`, m);
  
          if (existsSync(outPath)) unlinkSync(outPath);
  
      } catch (e) {
          console.error(e);
          m.reply("❌ Failed! Create nahi ho saka Fake Telegram Profile\n\n" + e.message);
      }
  };
  
  handler.help = ['faketele <Nama | Nomor | Bio | Username>'];
  handler.tags = ['maker'];
  handler.command = ['faketele', 'faketelegram'];
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
