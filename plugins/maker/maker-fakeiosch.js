// cr: Abdul MD
// maker/maker-fakeiosch — ek file: metadata + code feature (gabungan se engine2/plugins/maker/maker-fakeiosch.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "fakech",
    "fakechannel"
  ],
  "category": "maker",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature fakech (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/maker-fakeiosch", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/maker-fakeiosch.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  /**
 ‎✧ Name   : fake ch ios
 ‎✧ Creator   : Abdul MD
 ‎✧ Category : Canvas
 ‎✧ Link Source : https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d
  ‎**/
  
  const { createCanvas, loadImage, GlobalFonts } = require("@napi-rs/canvas");
  const { writeFile, mkdir, stat, unlink } = require("node:fs/promises");
  const { existsSync, unlinkSync } = require("node:fs");
  const { join } = require("node:path");
  const axios = __hmDef(require("axios"));
  
  let handler = async (m, { conn, text, command, usedPrefix }) => {
      let q = m.quoted ? m.quoted : m;
      let mime = (q.msg || q).mimetype || '';
  
      if (!/image/.test(mime)) {
          return m.reply(`*Format Ghalat!*\n\nPlease reply/bhejein tasveer ke liye Profile Photo Channel, phir daalein format text:\n\n*Misaal:* ${usedPrefix + command} RINA IMUP|3.621|13.10`);
      }
  
      if (!text) {
          return m.reply(`*Format Text Khali!*\n\n*Usage:* ${usedPrefix + command} Naam Channel | Amount Follower | Ghanta\n*Misaal:* ${usedPrefix + command} RINA IMUP|3.621|13.10`);
      }
  
      let [namaInput, pengikutInput, jamInput] = text.split('|').map(v => v ? v.trim() : '');
  
      if (!namaInput || !pengikutInput || !jamInput) {
          return m.reply(`*Input Nahi Complete!*\n\nMake sure karein filled 3 parameter:\n*Misaal:* ${usedPrefix + command} RINA IMUP|3.621|13.10`);
      }
  
      try {
          await m.reply("⏳ Processing Fake CH iOS...");
  
          let ppBuffer = await q.download();
  
          const ASSETS_DIR = join(process.cwd(), 'assets', 'fakech');
          const FONTS_DIR = join(ASSETS_DIR, 'fonts');
          const BG_LOCAL = join(ASSETS_DIR, 'bg_fakech.png');
          const TMP_DIR = join(process.cwd(), 'tmp');
  
          await mkdir(FONTS_DIR, { recursive: true });
          await mkdir(TMP_DIR, { recursive: true });
  
          const fonts = [
              {
                  url: 'https://fonts.gstatic.com/s/inter/v13/UcC73FwrK3iLTeHuS_fvQtMwCp50KnMa1ZL7W0Q5nw.woff2', 
                  name: 'Inter-Black-900.woff2', 
                  family: 'Inter', 
                  weight: '900' 
              },
              {
                  url: 'https://fonts.gstatic.com/s/inter/v13/UcC73FwrK3iLTeHuS_fvQtMwCp50KnMa1ZL7W0Q5nw.woff2', 
                  name: 'Inter-Medium-500.woff2', 
                  family: 'Inter', 
                  weight: '500' 
              },
              {
                  url: 'https://fonts.gstatic.com/s/inter/v13/UcC73FwrK3iLTeHuS_fvQtMwCp50KnMa1ZL7W0Q5nw.woff2', 
                  name: 'Inter-Bold-700.woff2', 
                  family: 'Inter', 
                  weight: '700' 
              }
          ];
  
          for (const f of fonts) {
              const fPath = join(FONTS_DIR, f.name);
              let isValid = false;
  
              if (existsSync(fPath)) {
                  const fileStat = await stat(fPath);
                  if (fileStat.size > 2000) { 
                      isValid = true;
                  } else {
                      await unlink(fPath);
                  }
              }
  
              if (!isValid) {
                  const fRes = await axios.get(f.url, { 
                      responseType: 'arraybuffer', 
                      headers: { 'User-Agent': 'Mozilla/5.0' },
                      timeout: 15000
                  });
                  await writeFile(fPath, Buffer.from(fRes.data));
              }
  
              try {
                  GlobalFonts.registerFromPath(fPath, f.family);
              } catch (err) {
                  console.warn(`Font warning [${f.name}]:`, err.message);
              }
          }
  
          const BG_URL = 'https://raw.githubusercontent.com/ryyntwx/Image-rinn/refs/heads/main/153a185e-f1de-4078-8042-fdfc56592c3d.png';
          if (!existsSync(BG_LOCAL)) {
              const bgRes = await axios.get(BG_URL, { responseType: 'arraybuffer', headers: { 'User-Agent': 'Mozilla/5.0' } });
              await writeFile(BG_LOCAL, Buffer.from(bgRes.data));
          }
  
          const bgImg = await loadImage(BG_LOCAL);
          const ppImg = await loadImage(ppBuffer);
  
          const canvas = createCanvas(bgImg.width, bgImg.height);
          const ctx = canvas.getContext('2d');
  
          ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
  
          let namaText = namaInput;
          let pengikutText = `${pengikutInput} Follower`;
          let jamText = jamInput;
  
          const config = {
              pp: { x: 585, y: 622, r: 213 },
              nama: { y: 908, maxSize: 68, maxWidth: 1000 },
              pengikut: { y: 995, size: 45 },
              jam: { x: 116, y: 63, size: 43 }
          };
  
          // pp
          ctx.save();
          ctx.beginPath();
          ctx.arc(config.pp.x, config.pp.y, config.pp.r, 0, Math.PI * 2, true);
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(ppImg, config.pp.x - config.pp.r, config.pp.y - config.pp.r, config.pp.r * 2, config.pp.r * 2);
          ctx.restore();
  
          // naam salurann
          ctx.fillStyle = '#FFFFFF';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
  
          let fontSize = config.nama.maxSize;
          ctx.font = `900 ${fontSize}px Inter, sans-serif`;
  
          while (ctx.measureText(namaText).width > config.nama.maxWidth && fontSize > 14) {
              fontSize -= 2;
              ctx.font = `900 ${fontSize}px Inter, sans-serif`;
          }
          ctx.fillText(namaText, canvas.width / 2, config.nama.y);
  
          // Follower
          ctx.fillStyle = '#8E8E93';
          ctx.font = `500 ${config.pengikut.size}px Inter, sans-serif`;
          ctx.fillText(pengikutText, canvas.width / 2, config.pengikut.y);
  
          // jamm
          ctx.fillStyle = '#FFFFFF';
          ctx.font = `700 ${config.jam.size}px Inter, sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillText(jamText, config.jam.x, config.jam.y);
  
          const outPath = join(TMP_DIR, `fakech-${Date.now()}.png`);
          await writeFile(outPath, await canvas.encode('png'));
  
          let captionText = `— *FAKE CH IOS* —\n\n✎ *Naam :* ${namaText}\n✎ *Follower :* ${pengikutText}\n✎ *Ghanta :* ${jamText}`;
  
          await conn.sendFile(m.chat, outPath, 'fakech.png', captionText, m);
  
          if (existsSync(outPath)) unlinkSync(outPath);
  
      } catch (e) {
          console.error(e);
          m.reply("❌ Error aa gaya jab processing Image\n\n" + e.message);
      }
  };
  
  handler.help = ['fakech <Nama | Pengikut | Jam>'];
  handler.tags = ['maker'];
  handler.command = ['fakech', 'fakechannel'];
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
