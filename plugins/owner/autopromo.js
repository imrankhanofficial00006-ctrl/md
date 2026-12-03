// cr: Abdul MD
// owner/autopromo — ek file: metadata + code feature (gabungan se engine7/plugins/owner/autopromo.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "Ad",
  "command": [
    "autopromo",
    "iklan"
  ],
  "category": "owner",
  "desc": "Auto Promo Channel Group mein",
  "usage": ".autopromo on/off/test",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/autopromo", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/autopromo.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const { getAssetBuffer } = require("../../lib/ext/src/lib/haimiya-asset-manager.e7.js");
  
  const pluginConfig = {
      name: ['autopromo', 'promosi'],
      alias: ['iklan'],
      category: 'owner',
      description: 'Auto Promo Channel Group mein',
      usage: '.autopromo on/off/test',
      isOwner: true
  };
  
  const CHANNEL_URL = config.saluran?.link || 'https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d';
  const IMAGE_PATH = config.assets?.haimiya2;
  
  const blacklist = []; // Sakta hai added ID group jo nahi chahte hain dipromosi
  
  // Delay 4 ghanta (sakta hai disesuaikan)
  const DELAY = 4 * 60 * 60 * 1000; // 4 ghanta
  
  // =====================
  // 🔥 COMMAND HANDLER
  // =====================
  async function handler(m, { sock }) {
      const db = getDatabase();
      const args = m.args[0]?.toLowerCase();
  
      if (args === 'on') {
          db.setting('autoPromo', true);
          return m.reply('✅ *Auto promo Active*\n\n> Promo hoga sent har 4 jam ke 2 Group random (min 20 member)');
      }
  
      if (args === 'off') {
          db.setting('autoPromo', false);
          return m.reply('❌ Auto promo turned OFF');
      }
  
      if (args === 'test') {
          await m.reply('⏳ Bhej raha test promo...');
          const result = await sendPromo(sock, true); // true = test mode (bhejein ke 1 group sirf)
          if (result) {
              return m.reply('✅ Test promo kamyab bheja gaya!');
          } else {
              return m.reply('❌ Test promo Failed!\n\n> Check karein:\n- Kya bot admin Group mein?\n- Kya Image `haimiya2.jpg` maujood hai?\n- Kya maujood hai Group ke sath >20 member?');
          }
      }
  
      if (args === 'blacklist') {
          const targetGroup = m.args[1];
          if (targetGroup && targetGroup.includes('@g.us')) {
              if (!blacklist.includes(targetGroup)) {
                  blacklist.push(targetGroup);
                  return m.reply(`✅ Group ${targetGroup} diblacklist se auto promo`);
              } else {
                  return m.reply(`⚠️ Group ho chuka maujood hai di blacklist`);
              }
          }
          return m.reply(`📋 *Blacklist Group:*\n${blacklist.length ? blacklist.join('\n') : '(kosong)'}`);
      }
  
      const status = db.setting('autoPromo') ? '✅ Active' : '❌ Off';
  
      return m.reply(
  `📢 *AUTO PROMO Abdul MD*
  
  Status : ${status}
  Delay : 4 ghanta
  Target : 2 group random (min 20 member)
  
  *Command:*
  > ${m.prefix}autopromo on
  > ${m.prefix}autopromo off
  > ${m.prefix}autopromo test
  > ${m.prefix}autopromo blacklist (dekhein blacklist)`
      );
  }
  
  // =====================
  // 🔥 SEND PROMO (FIXED)
  // =====================
  async function sendPromo(sock, isTest = false) {
      // Validasi Connection
      if (!sock || !sock.user) {
          console.log('[AUTO PROMO] ❌ Sock nahi ready');
          return false;
      }
  
      // Validasi tasveer
      const imageBuffer = getAssetBuffer("haimiya2");
      if (!imageBuffer) {
          console.log('[AUTO PROMO] ❌ Tasveer nahi mila:', IMAGE_PATH);
          return false;
      }
  
      // Lein list group
      let groups;
      try {
          groups = await sock.groupFetchAllParticipating();
          if (!groups || Object.keys(groups).length === 0) {
              console.log('[AUTO PROMO] ❌ Nahi maujood hai group');
              return false;
          }
      } catch (err) {
          console.log('[AUTO PROMO] ❌ Nakaam fetch group:', err.message);
          return false;
      }
  
      // Filter group valid
      const validGroups = Object.entries(groups)
          .filter(([id, g]) => {
              // Check karein Amount member (make sure karein properti participants maujood hai)
              const memberCount = g.participants ? g.participants.length : 0;
              return memberCount > 20 && !blacklist.includes(id);
          })
          .map(([id]) => id);
  
      if (!validGroups.length) {
          console.log('[AUTO PROMO] ❌ Nahi maujood hai group valid (min 20 member)');
          return false;
      }
  
      // Tentukan target
      let targets;
      if (isTest) {
          targets = [validGroups[0]]; // Test: bhejein ke 1 group sirf
          if (!targets[0]) {
              console.log('[AUTO PROMO] ❌ Nahi maujood hai group ke liye test');
              return false;
          }
      } else {
          // Random 2 group (ya kam agar nahi sirf)
          const shuffled = [...validGroups];
          for (let i = shuffled.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
          }
          targets = shuffled.slice(0, Math.min(2, shuffled.length));
      }
  
      // PROMO TEXTS
      const PROMO_TEXTS = [
  `╭━━━〔 😈 SERIUS YE? 〕━━━⬣
 ┃ Lu use bot ye…
 ┃ lekin nahi join Channel? 🗿
 ┃
 ┃ Wo kayak:
 ┃ eat mie baghair bumbu 😭
 ┃
 ┃ 🔥 Mein Channel:
 ┃ ✦ Update feature duluan
 ┃ ✦ Bocoran khufiya 👀
 ┃ ✦ Info important bot
 ┃
 ┃ 👇 Click karein Button neeche
 ╰━━━━━━━━━━━━━━━━⬣`,
  
  `╭━━━〔 💌 HEY DARLING 〕━━━⬣
 ┃ Hai aap jo dobara scroll 👀
 ┃
 ┃ Join Channel Abdul MD chalein 💕
 ┃ taake hamesha mila update Latest
 ┃
 ┃ ✦ Bot Info har din
 ┃ ✦ Feature makin OP 😈
 ┃
 ┃ 👇 Click karein Button neeche ya
 ╰━━━━━━━━━━━━━━━━⬣`,
  
  `╭━━━〔 🧠 FOMO ALERT 〕━━━⬣
 ┃ Bohot user doosra ho chuka join…
 ┃
 ┃ Lu abhi bhi abhi nahi? 🤨
 ┃
 ┃ ✦ Update sab se tez ⚡
 ┃ ✦ Info important 🔥
 ┃ ✦ Bocoran feature 👀
 ┃
 ┃ Mat sampe ketinggalan
 ┃ 👇 Join abhi
 ╰━━━━━━━━━━━━━━━━⬣`,
  
  `╭━━━〔 🗿 REAL TALK 〕━━━⬣
 ┃ Honest sirf ya…
 ┃
 ┃ Lu use bot har din
 ┃ lekin nahi join Channel 😏
 ┃
 ┃ Wo Gunah chota 🗿
 ┃
 ┃ 👇 Ho chuka click karein sirf
 ┃ Free ye 😈
 ╰━━━━━━━━━━━━━━━━⬣`
      ];
  
      const caption = PROMO_TEXTS[Math.floor(Math.random() * PROMO_TEXTS.length)];
      
      let successCount = 0;
  
      for (let groupId of targets) {
          try {
              // Option 1: Istemal karein sendMessage normal ke sath buttons (zyada universal)
              await sock.sendMessage(groupId, {
                  image: imageBuffer,
                  caption: caption + '\n\n© Abdul MD',
                  buttons: [
                      { buttonId: '.menu', buttonText: { displayText: '📋 Menu Bot' }, type: 1 },
                      { buttonId: '.owner', buttonText: { displayText: '👑 Bot Owner' }, type: 1 },
                      { buttonId: CHANNEL_URL, buttonText: { displayText: '📢 Join Channel' }, type: 1 }
                  ],
                  headerType: 4
              });
              
              console.log(`[AUTO PROMO] ✅ Sent ke ${groupId}`);
              successCount++;
              
          } catch (err) {
              // Agar buttons error, koshish karein bhejein baghair buttons (sirf tasveer + caption)
              console.log(`[AUTO PROMO] ⚠️ Nakaam bhejein ke sath buttons ke ${groupId}: ${err.message}`);
              
              try {
                  await sock.sendMessage(groupId, {
                      image: imageBuffer,
                      caption: caption + '\n\n© Abdul MD\n\n📢 Join: ' + CHANNEL_URL
                  });
                  console.log(`[AUTO PROMO] ✅ Sent (no buttons) ke ${groupId}`);
                  successCount++;
              } catch (err2) {
                  console.log(`[AUTO PROMO] ❌ Nakaam total ke ${groupId}: ${err2.message}`);
              }
          }
          
          // Pause deliver bhejein taake nahi kena rate limit
          await sleep(2000);
      }
  
      return successCount > 0;
  }
  
  // =====================
  // 🔥 AUTO RUNNER (FIXED)
  // =====================
  let lastPromoTime = 0;
  
  async function runAutoPromo(sock) {
      const db = getDatabase();
      
      // Check karein setting auto promo
      if (!db.setting('autoPromo')) return;
      
      // Check karein Connection
      if (!sock || !sock.user) return;
      
      const now = Date.now();
      
      // Check karein delay
      if (now - lastPromoTime < DELAY) return;
      
      // Update waqt aakhri Pehle bhejein taake nahi double
      lastPromoTime = now;
      
      console.log('[AUTO PROMO] 🔄 Running auto promo...');
      
      try {
          const result = await sendPromo(sock, false);
          if (result) {
              console.log('[AUTO PROMO] ✅ Auto promo khatam');
          } else {
              console.log('[AUTO PROMO] ❌ Auto promo nakaam');
              // Agar nakaam, reset timer biar koshish karein dobara baad mein
              lastPromoTime = 0;
          }
      } catch (err) {
          console.log('[AUTO PROMO] ❌ Error:', err.message);
          lastPromoTime = 0;
      }
  }
  
  // Helper function
  function sleep(ms) {
      return new Promise(resolve => setTimeout(resolve, ms));
  }
  
  // =====================
  // 🔥 EXPORT
  // =====================
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "runAutoPromo", { enumerable: true, get: () => runAutoPromo });
  return __hmExports
})
