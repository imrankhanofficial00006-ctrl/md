// cr: Abdul MD
// owner/srt — ek file: metadata + code feature (gabungan se engine3/plugins/owner/srt.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "srt",
  "command": [
    "srt",
    "shufflereplythumb",
    "shufflereply"
  ],
  "category": "owner",
  "desc": "System Shuffle Reply Thumb (SRT) ke liye reply random image interaktif",
  "usage": ".srt on",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/srt", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/srt.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const crypto = __hmDef(require("crypto"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { prepareWAMessageMedia, generateWAMessageFromContent, generateWAMessage, jidNormalizedUser } = require("../../lib/ext/src/lib/baileys.js");
  
  const pluginConfig = {
      name: 'srt',
      alias: ['shufflereplythumb', 'shufflereply'],
      category: 'owner',
      description: 'System Shuffle Reply Thumb (SRT) ke liye reply random image interaktif',
      usage: '.srt on',
      example: '.srt on',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 0,
      energi: 0,
      isEnabled: true
  };
  
  if (!global.srtSession) {
      global.srtSession = {};
  }
  
  const SHUFFLE_DIR = path.join(process.cwd(), 'assets', 'image', 'shuffle');
  
  function countShuffleImages() {
      if (!fs.existsSync(SHUFFLE_DIR)) return 0;
      const files = fs.readdirSync(SHUFFLE_DIR);
      return files.filter(f => f.endsWith('.jpg') || f.endsWith('.png') || f.endsWith('.jpeg')).length;
  }
  
  async function handler(m, { sock, args }) {
      try {
          const db = getDatabase();
          const action = args[0]?.toLowerCase();
  
          if (!action) {
              return m.reply(`🛠️ *SYSTEM SHUFFLE REPLY THUMB (SRT)*\n\nKhush aamdeed Menu mein pengelolaan tasveer Reply automatic. System ye memungkinkan bot ke liye reply kar raha hai ke sath tasveer *thumbnail* jo diacak khud-ba-khud se koleksi jo aap save karein.\n\nYe hai list command jo Available:\n- *.srt on* : Enabling feature shuffle taur par global.\n- *.srt off* : Disabling feature shuffle aur wapis ke settings start.\n- *.srt c* : Open kar raha hai Session tangkapan tasveer ke liye add kar raha hai koleksi naya ke mein database.\n- *.srt d* : Close kar raha hai Session tangkapan tasveer.\n- *.srt list* : Show kar raha hai tamam koleksi tasveer jo ho chuka Saved mein mein database bot.\n- *.srt del* : Delete kar raha tasveer se database (Istemal karein *.srt list* pehle ke liye showing gambarnya, phir *reply* ghalat ek tasveer wo ke sath command ye).`);
          }
  
          if (action === 'on') {
              db.setting('srtEnabled', true);
              await m.reply('✅ *FEATURE SRT SUCCESS! ENABLE HO GAYA*\n\nYe Feature ho chuka menyala taur par global. Har Reply bot jo supporting *thumbnail* abhi hoga show kar raha hai Image randomly se mein folder shuffle jo ho chuka dikumpulkan.');
          } 
          else if (action === 'off') {
              db.setting('srtEnabled', false);
              await m.reply('❌ *FEATURE SRT SUCCESS! DISABLE HO GAYA*\n\nUsage *thumbnail* Random ho chuka turned OFF. Tamam Reply bot hoga wapas use kar raha hai Image *default* default System.');
          } 
          else if (action === 'c' || action === 'capture') {
              global.srtSession[m.chat] = { sender: m.sender, count: 0 };
              const totalImages = countShuffleImages();
              await m.reply(`📸 *SESSION TANGKAPAN Tasveer STARTED*\n\nPlease kirimkan tasveer ek per ek taur par lagatar menerus ke mein obrolan ye. Bot hoga read karta hai har tasveer wo aur seedha menyimpannya khud-ba-khud ke mein System *database shuffle*.\n\n- Total tasveer Saved waqt ye: *${totalImages}*\n- Agar sab tasveer ho chuka khatam dikirimkan, stop karein Session ke sath command \`${m.prefix}srt d\`.`);
          } 
          else if (action === 'd' || action === 'done') {
              if (!global.srtSession[m.chat] || global.srtSession[m.chat].sender !== m.sender) {
                  return m.reply('❌ Aap ho raha nahi maujood hai mein mein Session penangkapan tasveer on ke liye waqt ye.');
              }
              const count = global.srtSession[m.chat].count;
              delete global.srtSession[m.chat];
              const totalImages = countShuffleImages();
              await m.reply(`✅ *SESSION TANGKAPAN Tasveer Khatam*\n\nSession ho chuka stopped aur tamam tasveer ho chuka processed.\n- Total tasveer naya jo shamil kiya gaya: *${count}*\n- Total keseluruhan tasveer mein System: *${totalImages}*`);
          } 
          else if (action === 'list') {
              if (!fs.existsSync(SHUFFLE_DIR)) return m.reply('❌ Abhi nahi maujood hai ek pun tasveer jo Saved mein mein direktori *shuffle*. Meherbani kar ke karein penangkapan tasveer pehle.');
              const files = fs.readdirSync(SHUFFLE_DIR).filter(f => f.endsWith('.jpg') || f.endsWith('.png') || f.endsWith('.jpeg'));
              if (files.length === 0) return m.reply('❌ Direktori *shuffle* abhi bhi khali. Meherbani kar ke istemal karein command tangkapan tasveer ke liye shuru karein add kar raha hai.');
              
              await m.reply(`📂 *List Tasveer SHUFFLE*\n\nSystem find kiya *${files.length}* tasveer jo Saved. Process kiya ja raha hai aur merangkai album ke liye show kiya gaya, meherbani kar ke thora intezar karein.`);
              
              try {
                  const opener = generateWAMessageFromContent(
                      m.chat,
                      {
                          messageContextInfo: { messageSecret: crypto.randomBytes(32) },
                          albumMessage: {
                              expectedImageCount: files.length,
                              expectedVideoCount: 0,
                          },
                      },
                      {
                          userJid: jidNormalizedUser(sock.user.id),
                          quoted: m,
                          upload: sock.waUploadToServer,
                      }
                  );
  
                  await sock.relayMessage(opener.key.remoteJid, opener.message, {
                      messageId: opener.key.id,
                  });
  
                  for (let i = 0; i < files.length; i++) {
                      const imgPath = path.join(SHUFFLE_DIR, files[i]);
                      const imgBuffer = fs.readFileSync(imgPath);
  
                      const msg = await generateWAMessage(opener.key.remoteJid, { image: imgBuffer }, {
                          upload: sock.waUploadToServer,
                      });
  
                      msg.message.messageContextInfo = {
                          messageSecret: crypto.randomBytes(32),
                          messageAssociation: {
                              associationType: 1,
                              parentMessageKey: opener.key,
                          },
                      };
  
                      await sock.relayMessage(msg.key.remoteJid, msg.message, {
                          messageId: msg.key.id,
                      });
                  }
              } catch (albumErr) {
                  console.error('Album Error:', albumErr);
                  return m.reply('❌ Koi error aa gaya hai waqt bana raha album tasveer.');
              }
          } 
          else if (action === 'del' || action === 'delete') {
              const isImage = m.isImage || (m.quoted && m.quoted.isImage);
              if (!isImage) {
                  return m.reply('❌ *METHOD DELETE KAR RAHA HAI IMAGE:*\n\n1. Type karein `.srt list` ke liye show kar raha hai poora koleksi Image.\n2. Reply karein (*reply*) galat ek Image jo appeared se album wo ke sath Command `.srt del`.');
              }
              
              await m.react('🕕');
              let buffer;
              try {
                  if (m.quoted && m.quoted.isImage) {
                      buffer = await m.quoted.download();
                  } else if (m.isImage) {
                      buffer = await m.download();
                  }
              } catch (e) {
                  return m.reply('❌ Nakaam downloading tasveer ke liye delete kiya gaya.');
              }
  
              if (buffer) {
                  const hash = crypto.createHash('md5').update(buffer).digest('hex').substring(0, 10);
                  const filename = `srt_${hash}.jpg`;
                  const filepath = path.join(SHUFFLE_DIR, filename);
  
                  if (fs.existsSync(filepath)) {
                      fs.unlinkSync(filepath);
                      await m.reply(`✅ *Tasveer Kamyab Delete kiya gaya*\n\nImage kamyab delete kiya gaya se database shuffle.`);
                  } else {
                      await m.reply('❌ *IMAGE NAHI MILI*\n\nYe Image nahi cocok ke sath jo maujood hai andar database shuffle (ya ho chuka deleted pehle wala).');
                  }
              }
              await m.react('✅');
          }
          else {
              await m.reply(`❌ Command lanjutan "${action}" nahi sakta hai recognized ki taraf se System.`);
          }
          
      } catch (error) {
          console.error('SRT List Error:', error);
          m.reply(te(m.prefix, m.command, m.pushName));
      }
  }
  
  async function srtAnswerHandler(m, sock) {
      if (!global.srtSession) return false;
      const session = global.srtSession[m.chat];
      if (!session || session.sender !== m.sender) return false;
  
      if (m.isCommand) return false;
  
      const isImage = m.isImage || (m.quoted && m.quoted.isImage);
      if (!isImage) return false;
  
      try {
          await m.react('🕕');
          let buffer;
          if (m.quoted && m.quoted.isImage) {
              buffer = await m.quoted.download();
          } else if (m.isImage) {
              buffer = await m.download();
          }
  
          if (buffer) {
              if (!fs.existsSync(SHUFFLE_DIR)) fs.mkdirSync(SHUFFLE_DIR, { recursive: true });
              
              const hash = crypto.createHash('md5').update(buffer).digest('hex').substring(0, 10);
              const ext = '.jpg';
              const filename = `srt_${hash}${ext}`;
              const filepath = path.join(SHUFFLE_DIR, filename);
  
              if (fs.existsSync(filepath)) {
                  await m.reply('⚠️ Tasveer jo sama Detected ho chuka Saved mein mein database.');
              } else {
                  fs.writeFileSync(filepath, buffer);
                  session.count++;
                  await m.reply(`✅ *Tasveer Kamyab SAVE HOTA HAI*\n\nImage ho chuka diamankan ke mein storage local bot.\n- Total tasveer shamil kiya gaya par Session ye: *${session.count}*`);
              }
          }
          await m.react('✅');
          return true;
      } catch (e) {
          await m.react('❌');
          await m.reply('❌ Koi error aa gaya hai fatal waqt trying download kar raha aur save kar raha hai tasveer wo.');
          return true;
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "srtAnswerHandler", { enumerable: true, get: () => srtAnswerHandler });
  return __hmExports
})
