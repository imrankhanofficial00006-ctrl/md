// cr: Abdul MD
// owner/startschedule — ek file: metadata + code feature (gabungan se engine7/plugins/owner/startschedule.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "startschedule",
  "command": [
    "startschedule",
    "startscheduler",
    "schedstart",
    "resumeschedule"
  ],
  "category": "owner",
  "desc": "Start kar raha hai repeat scheduler khaas ya tamam",
  "usage": ".startschedule <nama|all>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/startschedule", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/startschedule.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { startSchedulerByName, getFullSchedulerStatus } = require("../../lib/ext/src/lib/haimiya-scheduler.js");
  const { initSholatScheduler } = require("../../lib/ext/src/lib/haimiya-sholat-scheduler.js");
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e7.js"));
  const pluginConfig = {
      name: 'startschedule',
      alias: ['startscheduler', 'schedstart', 'resumeschedule'],
      category: 'owner',
      description: 'Start kar raha hai repeat scheduler khaas ya sab',
      usage: '.startschedule <naam|all>',
      example: '.startschedule Namaz',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  };
  
  async function handler(m, { sock, args }) {
      try {
          const target = args[0]?.toLowerCase();
          
          if (!target) {
              const helpText = `▶️ *sᴛᴀʀᴛ sᴄʜᴇᴅᴜʟᴇʀ*
  
  *Istemal:*
  \`.startschedule <naam>\`
  
  *Available schedulers:*
  • \`limitreset\` - Daily Limit Reset
  • \`groupschedule\` - Group Schedule
  • \`Rent\` - Rent Checker
 • \`paighamat\` - Scheduled Paighamat
  • \`Namaz\` - Namaz Scheduler
 • \`all\` - Sab scheduler
  
  *Misaal:*
  \`.startschedule Namaz\`
  \`.startschedule all\``;
              
              await m.reply(helpText);
              return;
          }
          
          if (target === 'sholat') {
              const db = getDatabase();
              const wasEnabled = db.setting('autoSholat');
              
              if (wasEnabled) {
                  await m.reply(`ℹ️ Namaz Scheduler ho chuka mein Condition on`);
                  return;
              }
              
              initSholatScheduler(sock);
              db.setting('autoSholat', true);
              
              await m.reply(`▶️ *sᴄʜᴇᴅᴜʟᴇʀ ᴅɪᴍᴜʟᴀɪ*
 
 > Scheduler: *Namaz Scheduler*
 > Status: ✅ On
 
 _Notifikasi waqt Namaz hoga bheja gaya Group mein jo enabling feature ini_`);
              return;
          }
          
          if (target === 'all') {
              initSholatScheduler(sock);
              const db = getDatabase();
              db.setting('autoSholat', true);
          }
          
          const result = startSchedulerByName(target, sock);
          
          if (result.started) {
              await m.reply(`▶️ *sᴄʜᴇᴅᴜʟᴇʀ ᴅɪᴍᴜʟᴀɪ*
  
  > Scheduler: *${result.name}*
 > Status: ✅ On
 
 _Scheduler ho chuka started kembali_`);
          } else {
              await m.reply(`❌ Scheduler nahi mila ya ho chuka on
  
  Istemal karein \`.startschedule\` ke liye dekh raha hai list scheduler`);
          }
      } catch (error) {
          console.error('[StartSchedule Error]', error);
          await m.reply(te(m.prefix, m.command, m.pushName));
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
