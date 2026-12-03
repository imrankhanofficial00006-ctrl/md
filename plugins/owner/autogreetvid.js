// cr: Abdul MD
// owner/autogreetvid — ek file: metadata + code feature (gabungan se engine7/plugins/owner/autogreetvid.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "autovidpagi",
  "command": [
    "autovidpagi",
    "autovidmalam",
    "greetvid"
  ],
  "category": "owner",
  "desc": "Auto bhejein video ucapan Subah Bakhair & night ke Channel",
  "usage": ".autogreetvid on/off/status/test/setch <1/2/3>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/autogreetvid", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/autogreetvid.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  
  const pluginConfig = {
      name: ['autogreetvid', 'autovideo', 'greetvideo'],
      alias: ['autovidpagi', 'autovidmalam', 'greetvid'],
      category: 'owner',
      description: 'Auto bhejein video ucapan Subah Bakhair & night ke Channel',
      usage: '.autogreetvid on/off/status/test/setch <1/2/3>',
      example: '.autogreetvid setch 1',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  };
  
  // Location video
  const VIDEO = {
      pagi: 'https://files.catbox.moe/xqrex2.mp4',
      malam: 'https://files.catbox.moe/roo141.mp4'
  };
  
  // Waqt default
  const DEFAULT_PAGI = '05:00';
  const DEFAULT_MALAM = '22:00';
  
  // Lein channel ID ki bunyad par Options
  function getChannelId(choice) {
      const channelMap = {
          '1': config.saluran?.id,
          '2': config.saluran?.id2,
          '3': config.saluran?.id3
      };
      return channelMap[choice] || config.saluran?.id;
  }
  
  // Lein naam channel ki bunyad par Options
  function getChannelName(choice) {
      const nameMap = {
          '1': config.saluran?.name || 'Channel 1',
          '2': config.saluran?.name2 || 'Channel 2',
          '3': config.saluran?.name3 || 'Channel 3'
      };
      return nameMap[choice] || `Channel ${choice}`;
  }
  
  // Paigham caption
  function getCaption(type) {
      if (type === 'pagi') {
          return `
 ╭━━━━━━━━━━━━━━━━━━━━━━━⬣
 ┃ 🦋✨ Abdul MD ✨🦋
 ┃ ── 「 𝐃𝐀𝐑𝐋𝐈𝐍𝐆 𝐌𝐎𝐃𝐄 」 ──
 ╰━━━━━━━━━━━━━━━━━━━━━━━⬣
 
 ╭━━━〔 🌅 𝐒𝐄𝐋𝐀𝐌𝐀𝐓 𝐏𝐀𝐆𝐈 〕━━━⬣
 ┃ Ohayou, Darling~ ☀️
 ┃ Mat bhool gaya sarapan taake strong
 ┃ nemenin main din ye 💕
 ╰━━━━━━━━━━━━━━━━━━━━━━━⬣
 
 ✨ Chalein himmmat, mat banayein main nunggu~`;
      }
      
      return `
 ╭━━━━━━━━━━━━━━━━━━━━━━━⬣
 ┃ 🦋✨ Abdul MD ✨🦋
 ┃ ── 「 𝐃𝐀𝐑𝐋𝐈𝐍𝐆 𝐌𝐎𝐃𝐄 」 ──
 ╰━━━━━━━━━━━━━━━━━━━━━━━⬣
 
 ╭━━━〔 🌙 𝐒𝐄𝐋𝐀𝐌𝐀𝐓 𝐌𝐀𝐋𝐀𝐌 〕━━━⬣
 ┃ Oyasumi, Darling~ 🌌
 ┃ Dream khoobsurat ya... 
 ┃ lekin mat mimpiin is ke ilawa main 😘
 ╰━━━━━━━━━━━━━━━━━━━━━━━⬣
 
 💫 Tidurlah, kal hum main dobara~`;
  }
  
  async function handler(m, { sock }) {
      const args = m.args || [];
      const cmd = args[0]?.toLowerCase();
      const database = getDatabase();
      
      // Inisialisasi setting default
      if (!database.setting('autoGreetVidChannel')) database.setting('autoGreetVidChannel', '1');
      
      const currentChannel = database.setting('autoGreetVidChannel') || '1';
      const saluranId = getChannelId(currentChannel);
      const saluranName = getChannelName(currentChannel);
  
      // ========== SET CHANNEL ==========
      if (cmd === 'setch') {
          const channelChoice = args[1];
          if (!channelChoice || !['1', '2', '3'].includes(channelChoice)) {
              return m.reply(
                  `🎬 *A U T O  G R E E T  V I D  -  S E T  C H A N N E L*\n\n` +
                  `> Chunein channel Destination:\n` +
                  `> 1️⃣ ${config.saluran?.name || 'Channel 1'} ${config.saluran?.id ? '✅' : '❌'}\n` +
                  `> 2️⃣ ${config.saluran?.name2 || 'Channel 2'} ${config.saluran?.id2 ? '✅' : '❌'}\n` +
                  `> 3️⃣ ${config.saluran?.name3 || 'Channel 3'} ${config.saluran?.id3 ? '✅' : '❌'}\n\n` +
                  `> Misaal: .autogreetvid setch 2`
              );
          }
          
          const targetId = getChannelId(channelChoice);
          if (!targetId) {
              return m.reply(`❌ *Channel ${channelChoice} abhi nahi dikonfigurasi!*\n> Fill karein pehle mein config.js part Channel.id${channelChoice}`);
          }
          
          database.setting('autoGreetVidChannel', channelChoice);
          m.react('✅');
          return m.reply(
              `✅ *C H A N N E L  D I U B A H*\n\n` +
              `📢 Abhi auto greet video hoga bheja gaya ke:\n` +
              `> ${getChannelName(channelChoice)} (${targetId})`
          );
      }
  
      // ========== TEST ==========
      if (cmd === 'test') {
          if (!saluranId) {
              return m.reply(`❌ *Channel ${currentChannel} abhi nahi filled ID-!*\n> Check karein config.Channel.id${currentChannel}`);
          }
          m.react('🔍');
          await m.reply(`🔍 *T E S T I N G...*\n> Bhej raha preview video ke ${saluranName}...`);
          try {
              await sendGreet(sock, saluranId, 'morning');
              await new Promise(res => setTimeout(res, 2000));
              await sendGreet(sock, saluranId, 'night');
              return m.reply(`✅ *T E S T  S U C C E S S*\n> Check karein Channel ${saluranName} Bos!`);
          } catch (err) {
              return m.reply(`❌ *G A G A L*\n> Reason: ${err.message}`);
          }
      }
  
      // ========== SET Ghanta MORNING ==========
      if (cmd === 'setpagi') {
          const time = args[1];
          if (!time || !/^\d{2}:\d{2}$/.test(time)) {
              return m.reply(`❌ Format ghalat hai! Misaal: 05:00\n> Ghanta zaroori hai mein format 24 ghanta (00:00 - 23:59)`);
          }
          database.setting('autoGreetVidPagi', time);
          return m.reply(`✅ Ghanta morning configured ke *${time}*`);
      }
  
      // ========== SET Ghanta NIGHT ==========
      if (cmd === 'setmalam') {
          const time = args[1];
          if (!time || !/^\d{2}:\d{2}$/.test(time)) {
              return m.reply(`❌ Format ghalat hai! Misaal: 22:00\n> Ghanta zaroori hai mein format 24 ghanta (00:00 - 23:59)`);
          }
          database.setting('autoGreetVidMalam', time);
          return m.reply(`✅ Ghanta night configured ke *${time}*`);
      }
  
      // ========== ON ==========
      if (cmd === 'on') {
          database.setting('autoGreetVid', true);
          m.react('✅');
          return m.reply(`✅ *A U T O  G R E E T  V I D E O  A K T I F*\n> Channel: ${saluranName}\n> Video morning & night hoga bheja gaya automatic`);
      }
  
      // ========== OFF ==========
      if (cmd === 'off') {
          database.setting('autoGreetVid', false);
          m.react('❌');
          return m.reply(`❌ *A U T O  G R E E T  V I D E O  D I N O N A K T I F K A N*`);
      }
  
      // ========== STATUS ==========
      const status = database.setting('autoGreetVid') ? '✅ Active' : '❌ Inactive';
      const pagi = database.setting('autoGreetVidPagi') || DEFAULT_PAGI;
      const malam = database.setting('autoGreetVidMalam') || DEFAULT_MALAM;
      
      // Check karein channel kahan jo ho chuka filled
      const channelStatus = [
          `1️⃣ ${config.saluran?.name || 'Channel 1'}: ${config.saluran?.id ? '✅' : '❌'}`,
          `2️⃣ ${config.saluran?.name2 || 'Channel 2'}: ${config.saluran?.id2 ? '✅' : '❌'}`,
          `3️⃣ ${config.saluran?.name3 || 'Channel 3'}: ${config.saluran?.id3 ? '✅' : '❌'}`
      ].filter(c => c.includes('✅')).join('\n> ');
  
      return m.reply(
          `🎬 *A U T O  G R E E T  V I D E O*\n\n` +
          `╭┈┈⬡「 📋 *S T A T U S* 」\n` +
          `┃ 🔔 Status: ${status}\n` +
          `┃ 📢 Channel on: ${saluranName} (${saluranId || '❌'})\n` +
          `┃ 🌅 Morning: ${pagi}\n` +
          `┃ 🌙 Night: ${malam}\n` +
          `┃ 🎬 Type: Video\n` +
          `┃ 🕐 Zona: Asia/Makassar ✅\n` +
          `╰┈┈⬡\n\n` +
          `╭┈┈⬡「 📡 *C H A N N E L  T E R S E D I A* 」\n` +
          `> ${channelStatus}\n` +
          `╰┈┈⬡\n\n` +
          `> *Usage:*\n` +
          `> \`${m.prefix}autogreetvid on/off\`\n` +
          `> \`${m.prefix}autogreetvid setch 1/2/3\`\n` +
          `> \`${m.prefix}autogreetvid setpagi 06:00\`\n` +
          `> \`${m.prefix}autogreetvid setmalam 23:00\`\n` +
          `> \`${m.prefix}autogreetvid test\``
      );
  }
  
  async function sendGreet(sock, jid, type) {
      const isPagi = type === 'pagi';
      const videoPath = isPagi ? VIDEO.pagi : VIDEO.malam;
      
      if (!videoPath) {
          throw new Error(`URL video ${type} nahi Available!`);
      }
  
      await sock.sendMessage(jid, {
          video: { url: videoPath },
          caption: getCaption(type),
          mimetype: 'video/mp4'
      });
  }
  
  async function runAutoGreetVideo(sock) {
      const db = getDatabase();
      if (!db.setting('autoGreetVid')) return;
  
      const now = new Date();
      const makassar = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Makassar" }));
      const currentHour = makassar.getHours();
      const currentMinute = makassar.getMinutes();
  
      // Lein channel se database
      const channelChoice = db.setting('autoGreetVidChannel') || '1';
      const saluranId = getChannelId(channelChoice);
      
      if (!saluranId) return;
  
      if (!global.autoGreetVidLock) global.autoGreetVidLock = { pagi: -1, malam: -1 };
  
      const pagiTime = db.setting('autoGreetVidPagi') || DEFAULT_PAGI;
      const malamTime = db.setting('autoGreetVidMalam') || DEFAULT_MALAM;
  
      const [pagiHour, pagiMinute] = pagiTime.split(':').map(Number);
      const [malamHour, malamMinute] = malamTime.split(':').map(Number);
  
      // Check karein MORNING
      if (currentHour === pagiHour && currentMinute === pagiMinute) {
          if (global.autoGreetVidLock.pagi !== currentHour) {
              global.autoGreetVidLock.pagi = currentHour;
              try {
                  await sendGreet(sock, saluranId, 'morning');
                  console.log(`[AutoGreetVideo] ✅ Video Morning Sent ke Channel ${channelChoice}`);
              } catch (e) {
                  global.autoGreetVidLock.pagi = -1;
                  console.log('❌ Error AutoGreetVideo Morning:', e.message);
              }
          }
      } else {
          if (global.autoGreetVidLock.pagi !== -1) global.autoGreetVidLock.pagi = -1;
      }
  
      // Check karein NIGHT
      if (currentHour === malamHour && currentMinute === malamMinute) {
          if (global.autoGreetVidLock.malam !== currentHour) {
              global.autoGreetVidLock.malam = currentHour;
              try {
                  await sendGreet(sock, saluranId, 'night');
                  console.log(`[AutoGreetVideo] ✅ Video Night Sent ke Channel ${channelChoice}`);
              } catch (e) {
                  global.autoGreetVidLock.malam = -1;
                  console.log('❌ Error AutoGreetVideo Night:', e.message);
              }
          }
      } else {
          if (global.autoGreetVidLock.malam !== -1) global.autoGreetVidLock.malam = -1;
      }
  }
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "runAutoGreetVideo", { enumerable: true, get: () => runAutoGreetVideo });
  return __hmExports
})
