// cr: Abdul MD
// owner/autogreet2 — ek file: metadata + code feature (gabungan se engine7/plugins/owner/autogreet2.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "autosiang",
  "command": [
    "autosiang",
    "autosore",
    "greetsiang",
    "greetsore"
  ],
  "category": "owner",
  "desc": "Auto bhejein ucapan Good Afternoon & evening ke Channel",
  "usage": ".autogreet2 on/off/status/test/setch <1/2/3>",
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
module.exports = __hm.plugin("owner/autogreet2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/autogreet2.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  
  const pluginConfig = {
      name: ['autogreet2', 'autosiangsore'],
      alias: ['autosiang', 'autosore', 'greetsiang', 'greetsore'],
      category: 'owner',
      description: 'Auto bhejein ucapan Good Afternoon & evening ke Channel',
      usage: '.autogreet2 on/off/status/test/setch <1/2/3>',
      example: '.autogreet2 setch 1',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  };
  
  // Tasveer
  const IMAGE = {
      siang: 'https://files.catbox.moe/tfkuf4.jpg',
      sore: 'https://files.catbox.moe/tfkuf4.jpg'
  };
  
  // Waqt default
  const DEFAULT_SIANG = '12:00';
  const DEFAULT_SORE = '17:00';
  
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
  
  // Paigham
  function getCaption(type) {
      if (type === 'siang') {
          return `
 ╭━━━━━━━━━━━━━━━━━━━━━━━⬣
 ┃ 🦋✨ Abdul MD ✨🦋
 ┃ ── 「 𝐃𝐀𝐑𝐋𝐈𝐍𝐆 𝐌𝐎𝐃𝐄 」 ──
 ╰━━━━━━━━━━━━━━━━━━━━━━━⬣
 
 ╭━━━〔 ☀️ 𝐒𝐄𝐋𝐀𝐌𝐀𝐓 𝐒𝐈𝐀𝐍𝐆 〕━━━⬣
 ┃ Darling, ho chuka afternoon ye! 🌞
 ┃ Ho chuka eat afternoon abhi nahi? Mat bhool gaya ya~
 ┃ Main gamau dekhein Darling kelaparan 💕
 ╰━━━━━━━━━━━━━━━━━━━━━━━⬣
 
 🔥 Fixed himmmat setengah din dobara, Darling!`;
      }
      
      return `
 ╭━━━━━━━━━━━━━━━━━━━━━━━⬣
 ┃ 🦋✨ Abdul MD ✨🦋
 ┃ ── 「 𝐃𝐀𝐑𝐋𝐈𝐍𝐆 𝐌𝐎𝐃𝐄 」 ──
 ╰━━━━━━━━━━━━━━━━━━━━━━━⬣
 
 ╭━━━〔 🌇 𝐒𝐄𝐋𝐀𝐌𝐀𝐓 𝐒𝐎𝐑𝐄 〕━━━⬣
 ┃ Darling~ Sun shuru karein ghar wapas ye 🌤️
 ┃ Kaise harimu? Mazedar na? Story 💕
 ┃ Thora dobara malem, hum aage barhein dobara ya~
 ╰━━━━━━━━━━━━━━━━━━━━━━━⬣
 
 💫 Rest pehle thora, Darling! Baad mein malem hum aage barhein~`;
  }
  
  async function handler(m, { sock }) {
      const args = m.args || [];
      const cmd = args[0]?.toLowerCase();
      const database = getDatabase();
      
      // Inisialisasi setting default
      if (!database.setting('autoGreet2Channel')) database.setting('autoGreet2Channel', '1');
      
      const currentChannel = database.setting('autoGreet2Channel') || '1';
      const saluranId = getChannelId(currentChannel);
      const saluranName = getChannelName(currentChannel);
  
      // ========== SET CHANNEL ==========
      if (cmd === 'setch') {
          const channelChoice = args[1];
          if (!channelChoice || !['1', '2', '3'].includes(channelChoice)) {
              return m.reply(
                  `🌞 *A U T O  G R E E T  2  -  S E T  C H A N N E L*\n\n` +
                  `> Chunein channel Destination:\n` +
                  `> 1️⃣ ${config.saluran?.name || 'Channel 1'} ${config.saluran?.id ? '✅' : '❌'}\n` +
                  `> 2️⃣ ${config.saluran?.name2 || 'Channel 2'} ${config.saluran?.id2 ? '✅' : '❌'}\n` +
                  `> 3️⃣ ${config.saluran?.name3 || 'Channel 3'} ${config.saluran?.id3 ? '✅' : '❌'}\n\n` +
                  `> Misaal: .autogreet2 setch 2`
              );
          }
          
          const targetId = getChannelId(channelChoice);
          if (!targetId) {
              return m.reply(`❌ *Channel ${channelChoice} abhi nahi dikonfigurasi!*\n> Fill karein pehle mein config.js part Channel.id${channelChoice}`);
          }
          
          database.setting('autoGreet2Channel', channelChoice);
          m.react('✅');
          return m.reply(
              `✅ *C H A N N E L  D I U B A H*\n\n` +
              `📢 Abhi auto greet afternoon/evening hoga bheja gaya ke:\n` +
              `> ${getChannelName(channelChoice)} (${targetId})`
          );
      }
  
      // ========== TEST ==========
      if (cmd === 'test') {
          if (!saluranId) {
              return m.reply(`❌ *Channel ${currentChannel} abhi nahi filled ID-!*\n> Check karein config.Channel.id${currentChannel}`);
          }
          m.react('🔍');
          await m.reply(`🔍 *T E S T I N G...*\n> Bhej raha preview afternoon & evening ke ${saluranName}...`);
          try {
              await sendGreet(sock, saluranId, 'afternoon');
              await new Promise(res => setTimeout(res, 2000));
              await sendGreet(sock, saluranId, 'evening');
              return m.reply(`✅ *T E S T  S U C C E S S*\n> Check karein Channel ${saluranName} Bos!`);
          } catch (err) {
              return m.reply(`❌ *G A G A L*\n> Reason: ${err.message}`);
          }
      }
  
      // ========== SET Ghanta AFTERNOON ==========
      if (cmd === 'setsiang') {
          const time = args[1];
          if (!time || !/^\d{2}:\d{2}$/.test(time)) {
              return m.reply(`❌ Format ghalat hai! Misaal: 12:00\n> Ghanta zaroori hai mein format 24 ghanta (00:00 - 23:59)`);
          }
          database.setting('autoGreetSiang', time);
          return m.reply(`✅ Ghanta afternoon configured ke *${time}*`);
      }
  
      // ========== SET Ghanta EVENING ==========
      if (cmd === 'setsore') {
          const time = args[1];
          if (!time || !/^\d{2}:\d{2}$/.test(time)) {
              return m.reply(`❌ Format ghalat hai! Misaal: 17:00\n> Ghanta zaroori hai mein format 24 ghanta (00:00 - 23:59)`);
          }
          database.setting('autoGreetSore', time);
          return m.reply(`✅ Ghanta evening configured ke *${time}*`);
      }
  
      // ========== ON ==========
      if (cmd === 'on') {
          database.setting('autoGreet2', true);
          m.react('✅');
          return m.reply(`✅ *A U T O  G R E E T  2  A K T I F*\n> Channel: ${saluranName}\n> Afternoon & evening hoga bheja gaya automatic`);
      }
  
      // ========== OFF ==========
      if (cmd === 'off') {
          database.setting('autoGreet2', false);
          m.react('❌');
          return m.reply(`❌ *A U T O  G R E E T  2  D I N O N A K T I F K A N*`);
      }
  
      // ========== STATUS ==========
      const status = database.setting('autoGreet2') ? '✅ Active' : '❌ Inactive';
      const siang = database.setting('autoGreetSiang') || DEFAULT_SIANG;
      const sore = database.setting('autoGreetSore') || DEFAULT_SORE;
      
      // Check karein channel kahan jo ho chuka filled
      const channelStatus = [
          `1️⃣ ${config.saluran?.name || 'Channel 1'}: ${config.saluran?.id ? '✅' : '❌'}`,
          `2️⃣ ${config.saluran?.name2 || 'Channel 2'}: ${config.saluran?.id2 ? '✅' : '❌'}`,
          `3️⃣ ${config.saluran?.name3 || 'Channel 3'}: ${config.saluran?.id3 ? '✅' : '❌'}`
      ].filter(c => c.includes('✅')).join('\n> ');
  
      return m.reply(
          `🌞 *A U T O  G R E E T  2*\n\n` +
          `╭┈┈⬡「 📋 *S T A T U S* 」\n` +
          `┃ 🔔 Status: ${status}\n` +
          `┃ 📢 Channel on: ${saluranName} (${saluranId || '❌'})\n` +
          `┃ ☀️ Afternoon: ${siang}\n` +
          `┃ 🌇 Evening: ${sore}\n` +
          `┃ 🕐 Zona: Asia/Makassar ✅\n` +
          `╰┈┈⬡\n\n` +
          `╭┈┈⬡「 📡 *C H A N N E L  T E R S E D I A* 」\n` +
          `> ${channelStatus}\n` +
          `╰┈┈⬡\n\n` +
          `> *Usage:*\n` +
          `> \`${m.prefix}autogreet2 on/off\`\n` +
          `> \`${m.prefix}autogreet2 setch 1/2/3\`\n` +
          `> \`${m.prefix}autogreet2 setsiang 12:00\`\n` +
          `> \`${m.prefix}autogreet2 setsore 17:00\`\n` +
          `> \`${m.prefix}autogreet2 test\``
      );
  }
  
  async function sendGreet(sock, jid, type) {
      const imageUrl = IMAGE[type];
      const response = await fetch(imageUrl, {
          headers: { 'User-Agent': 'Mozilla/5.0' },
          signal: AbortSignal.timeout(15000)
      });
      if (!response.ok) throw new Error(`Nakaam loading tasveer (${response.status})`);
  
      const imageBuffer = Buffer.from(await response.arrayBuffer());
      await sock.sendMessage(jid, {
          image: imageBuffer,
          caption: getCaption(type)
      });
  }
  
  async function runAutoGreet2(sock) {
      const db = getDatabase();
      if (!db.setting('autoGreet2')) return;
  
      const now = new Date();
      const makassar = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Makassar" }));
      const currentHour = makassar.getHours();
      const currentMinute = makassar.getMinutes();
  
      // Lein channel se database
      const channelChoice = db.setting('autoGreet2Channel') || '1';
      const saluranId = getChannelId(channelChoice);
      
      if (!saluranId) return;
  
      if (!global.autoGreet2Lock) global.autoGreet2Lock = { siang: -1, sore: -1 };
  
      const siangTime = db.setting('autoGreetSiang') || DEFAULT_SIANG;
      const soreTime = db.setting('autoGreetSore') || DEFAULT_SORE;
  
      const [siangHour, siangMinute] = siangTime.split(':').map(Number);
      const [soreHour, soreMinute] = soreTime.split(':').map(Number);
  
      // Check karein AFTERNOON
      if (currentHour === siangHour && currentMinute === siangMinute) {
          if (global.autoGreet2Lock.siang !== currentHour) {
              global.autoGreet2Lock.siang = currentHour;
              try {
                  await sendGreet(sock, saluranId, 'afternoon');
                  console.log(`[AutoGreet2] ✅ Afternoon Sent ke Channel ${channelChoice}`);
              } catch (e) {
                  global.autoGreet2Lock.siang = -1;
                  console.log('❌ Error AutoGreet2 Afternoon:', e.message);
              }
          }
      } else {
          if (global.autoGreet2Lock.siang !== -1) global.autoGreet2Lock.siang = -1;
      }
  
      // Check karein EVENING
      if (currentHour === soreHour && currentMinute === soreMinute) {
          if (global.autoGreet2Lock.sore !== currentHour) {
              global.autoGreet2Lock.sore = currentHour;
              try {
                  await sendGreet(sock, saluranId, 'evening');
                  console.log(`[AutoGreet2] ✅ Evening Sent ke Channel ${channelChoice}`);
              } catch (e) {
                  global.autoGreet2Lock.sore = -1;
                  console.log('❌ Error AutoGreet2 Evening:', e.message);
              }
          }
      } else {
          if (global.autoGreet2Lock.sore !== -1) global.autoGreet2Lock.sore = -1;
      }
  }
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "runAutoGreet2", { enumerable: true, get: () => runAutoGreet2 });
  return __hmExports
})
