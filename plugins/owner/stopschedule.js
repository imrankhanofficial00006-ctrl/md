// cr: Abdul MD
// owner/stopschedule — ek file: metadata + code feature (gabungan se engine7/plugins/owner/stopschedule.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "stopschedule",
  "command": [
    "stopschedule",
    "stopscheduler",
    "schedstop",
    "pauseschedule"
  ],
  "category": "owner",
  "desc": "Stop kar raha hai scheduler khaas ya tamam",
  "usage": ".stopschedule <nama|all>",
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
module.exports = __hm.plugin("owner/stopschedule", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/stopschedule.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { stopSchedulerByName, getFullSchedulerStatus } = require("../../lib/ext/src/lib/haimiya-scheduler.js");
  const { stopSholatScheduler } = require("../../lib/ext/src/lib/haimiya-sholat-scheduler.js");
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e7.js"));
  const pluginConfig = {
      name: 'stopschedule',
      alias: ['stopscheduler', 'schedstop', 'pauseschedule'],
      category: 'owner',
      description: 'Stop kar raha hai scheduler khaas ya sab',
      usage: '.stopschedule <naam|all>',
      example: '.stopschedule Namaz',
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
              const helpText = `🛑 *sᴛᴏᴘ sᴄʜᴇᴅᴜʟᴇʀ*
  
  *Istemal:*
  \`.stopschedule <naam>\`
  
  *Available schedulers:*
  • \`limitreset\` - Daily Limit Reset
  • \`groupschedule\` - Group Schedule
  • \`Rent\` - Rent Checker
 • \`paighamat\` - Scheduled Paighamat
  • \`Namaz\` - Namaz Scheduler
 • \`all\` - Sab scheduler
  
  *Misaal:*
  \`.stopschedule Namaz\`
  \`.stopschedule all\``;
              
              await m.reply(helpText);
              return;
          }
          
          if (target === 'sholat') {
              const db = getDatabase();
              const wasEnabled = db.setting('autoSholat');
              
              if (!wasEnabled) {
                  await m.reply(`ℹ️ Namaz Scheduler ho chuka mein Condition off`);
                  return;
              }
              
              stopSholatScheduler();
              db.setting('autoSholat', false);
              
              await m.reply(`🛑 *sᴄʜᴇᴅᴜʟᴇʀ ᴅɪʜᴇɴᴛɪᴋᴀɴ*
 
 > Scheduler: *Namaz Scheduler*
 > Status: ❌ Stopped
 
 _Gunakan \`.startschedule Namaz\` ke liye enabling kembali_`);
              return;
          }
          
          if (target === 'all') {
              stopSholatScheduler();
              const db = getDatabase();
              db.setting('autoSholat', false);
          }
          
          const result = stopSchedulerByName(target);
          
          if (result.stopped) {
              await m.reply(`🛑 *sᴄʜᴇᴅᴜʟᴇʀ ᴅɪʜᴇɴᴛɪᴋᴀɴ*
  
  > Scheduler: *${result.name}*
 > Status: ❌ Stopped
 
 _Gunakan \`.startschedule ${target}\` ke liye enabling kembali_`);
          } else {
              await m.reply(`❌ Scheduler nahi mila ya ho chuka off
  
  Istemal karein \`.stopschedule\` ke liye dekh raha hai list scheduler`);
          }
      } catch (error) {
          console.error('[StopSchedule Error]', error);
          await m.reply(te(m.prefix, m.command, m.pushName));
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
