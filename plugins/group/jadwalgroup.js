// cr: Abdul MD
// group/jadwalgroup — ek file: metadata + code feature (gabungan se engine3/plugins/group/jadwalgroup.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "jadwalgroup",
  "command": [
    "jadwalgroup",
    "schedulegroup",
    "jdwlgrup",
    "autoopenclose"
  ],
  "category": "group",
  "desc": "Schedule kholein/band karein Group automatic",
  "usage": ".jadwalgroup <open/close> <HH:MM>",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": true,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/jadwalgroup", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/jadwalgroup.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
      name: 'jadwalgroup',
      alias: ['schedulegroup', 'jdwlgrup', 'autoopenclose'],
      category: 'group',
      description: 'Schedule kholein/band karein group automatic',
      usage: '.jadwalgroup <open/close> <HH:MM>',
      example: '.jadwalgroup open 06:00',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true,
      isAdmin: true,
      isBotAdmin: true
  };
  
  function parseTime(timeStr) {
      if (!timeStr || typeof timeStr !== 'string') return null;
      
      const cleaned = timeStr.trim().replace(/\s+/g, '');
      const match = cleaned.match(/^(\d{1,2}):(\d{2})$/);
      if (!match) return null;
      
      const hours = parseInt(match[1]);
      const minutes = parseInt(match[2]);
      
      if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
      
      return { hours, minutes };
  }
  
  function formatTime(hours, minutes) {
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  }
  
  async function handler(m, { sock, db }) {
      const args = m.args || []
      const action = args[0]?.toLowerCase();
      
      let time = args[1];
      if (args.length >= 4 && args[2] === ':') {
          time = `${args[1]}:${args[3]}`;
      } else if (args.length >= 2) {
          time = args.slice(1).join('').replace(/\s+/g, '');
      }
      
      if (!action) {
          const group = db.getGroup(m.chat) || {};
          const openTime = group.scheduleOpen || null;
          const closeTime = group.scheduleClose || null;
          
          let scheduleInfo = `⏰ *ᴊᴀᴅᴡᴀʟ ɢʀᴜᴘ*
  
  「 📋 *sᴛᴀᴛᴜs* 」
  🔓 ᴏᴘᴇɴ: *${openTime || 'Active nahi hai'}*
  🔒 ᴄʟᴏsᴇ: *${closeTime || 'Active nahi hai'}*
 
 *Use karne ka tareeqa:*
 \`.jadwalgroup open 06:00\`
  \`.jadwalgroup close 22:00\`
  \`.jadwalgroup delete karein open\`
  \`.jadwalgroup delete karein close\``;
          
          await m.reply(scheduleInfo);
          return;
      }
      
      if (action === 'hapus' || action === 'delete' || action === 'remove') {
          const type = args[1]?.toLowerCase();
          
          if (type !== 'open' && type !== 'close') {
              await m.reply(
                  `⚠️ *ᴠᴀʟɪᴅᴀsɪ ɢᴀɢᴀʟ*\n\n` +
                  `> Istemal karein: \`.jadwalgroup delete karein open\`\n` +
                  `> ya: \`.jadwalgroup delete karein close\``
              );
              return;
          }
          
          const group = db.getGroup(m.chat) || {};
          
          if (type === 'open') {
              delete group.scheduleOpen;
              db.setGroup(m.chat, group);
              
              await m.reply(
                  `✅ *ʙᴇʀʜᴀsɪʟ*\n\n` +
                  `> Schedule *kholein group* automatic ho chuka delete kiya gaya.`
              );
          } else {
              delete group.scheduleClose;
              db.setGroup(m.chat, group);
              
              await m.reply(
                  `✅ *ʙᴇʀʜᴀsɪʟ*\n\n` +
                  `> Schedule *band karein group* automatic ho chuka delete kiya gaya.`
              );
          }
          return;
      }
      
      if (action !== 'open' && action !== 'close') {
          await m.reply(
              `⚠️ *ᴠᴀʟɪᴅᴀsɪ ɢᴀɢᴀʟ*\n\n` +
              `> Action zaroori hai \`open\` ya \`close\`!\n\n` +
              `> *Misaal:*\n` +
              `> \`.jadwalgroup open 06:00\`\n` +
              `> \`.jadwalgroup close 22:00\``
          );
          return;
      }
      
      if (!time) {
          await m.reply(
              `⚠️ *ᴠᴀʟɪᴅᴀsɪ ɢᴀɢᴀʟ*\n\n` +
              `> Waqt zaroori hai filled!\n\n` +
              `> *Format:* \`HH:MM\` (24 ghanta)\n` +
              `> *Misaal:* \`.jadwalgroup ${action} 08:00\``
          );
          return;
      }
      
      const parsed = parseTime(time);
      if (!parsed) {
          await m.reply(
              `⚠️ *ᴠᴀʟɪᴅᴀsɪ ɢᴀɢᴀʟ*\n\n` +
              `> Format waqt ghalat hai!\n\n` +
              `> *Format:* \`HH:MM\` (24 ghanta)\n` +
              `> *Misaal:* \`06:00\`, \`22:30\`, \`08:15\``
          );
          return;
      }
      
      const group = db.getGroup(m.chat) || {};
      const formattedTime = formatTime(parsed.hours, parsed.minutes);
      
      if (action === 'open') {
          group.scheduleOpen = formattedTime;
      } else {
          group.scheduleClose = formattedTime;
      }
      
      db.setGroup(m.chat, group);
      
      const actionText = action === 'open' ? 'OPEN KAREIN' : 'CLOSE KAREIN';
      const emoji = action === 'open' ? '🔓' : '🔒';
      
      const successMsg = `✅ *ᴊᴀᴅᴡᴀʟ ᴅɪsɪᴍᴘᴀɴ*
  
  ╭┈┈⬡「 ⏰ *sᴇᴛᴛɪɴɢ* 」
  ┃ ㊗ ${emoji} ᴀᴋsɪ: *${actionText}*
  ┃ ㊗ ⏱️ ᴡᴀᴋᴛᴜ: *${formattedTime} WIB*
 ┃ ㊗ 📡 sᴛᴀᴛᴜs: *🟢 On*
 ╰┈┈⬡
 
 > _Grup hoga automatic ${action === 'open' ? 'opened' : 'closed'}_
  > _setiap din par ghanta *${formattedTime}* WIB._`;
      
      await m.reply(successMsg);
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
