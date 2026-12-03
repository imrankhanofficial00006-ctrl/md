// cr: Abdul MD
// owner/cekschedule — ek file: metadata + code feature (gabungan se engine7/plugins/owner/cekschedule.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "cekschedule",
  "command": [
    "cekschedule",
    "cekscheduler",
    "schedulerstatus",
    "schedstatus"
  ],
  "category": "owner",
  "desc": "dekhein status tamam scheduler bot",
  "usage": ".cekschedule",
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
module.exports = __hm.plugin("owner/cekschedule", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/cekschedule.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getFullSchedulerStatus, formatTimeRemaining, getMsUntilTime } = require("../../lib/ext/src/lib/haimiya-scheduler.js");
  const { initSholatScheduler, stopSholatScheduler } = require("../../lib/ext/src/lib/haimiya-sholat-scheduler.js");
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const { getTodaySchedule, extractPrayerTimes } = require("../../lib/ext/src/lib/haimiya-sholat-api.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e7.js"));
  const pluginConfig = {
      name: 'cekschedule',
      alias: ['cekscheduler', 'schedulerstatus', 'schedstatus'],
      category: 'owner',
      description: 'dekhein status sab scheduler bot',
      usage: '.cekschedule',
      example: '.cekschedule',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  };
  
  async function handler(m, { sock }) {
      try {
          const status = getFullSchedulerStatus();
          const db = getDatabase();
          const sholatEnabled = db.setting('autoSholat') || false;
  
          let text = `📊 *sᴄʜᴇᴅᴜʟᴇʀ sᴛᴀᴛᴜs*\n\n`;
  
          for (const sched of status.schedulers) {
              const statusIcon = sched.running ? '✅' : '❌';
              text += `${statusIcon} *${sched.name}*\n`;
              text += `   └ Key: \`${sched.key}\`\n`;
              text += `   └ ${sched.description}\n`;
  
              if (sched.lastRun && sched.lastRun !== '-' && sched.lastRun !== 'Never') {
                  text += `   └ Last: ${sched.lastRun}\n`;
              }
  
              if (sched.stats) {
                  if (sched.stats.totalResets) {
                      text += `   └ Total Resets: ${sched.stats.totalResets}\n`;
                  }
                  if (sched.stats.activeMessages !== undefined) {
                      text += `   └ Chalu hai: ${sched.stats.activeMessages} | Sent: ${sched.stats.totalSent}\n`;
                  }
              }
              text += `\n`;
          }
  
          const sholatIcon = sholatEnabled ? '✅' : '❌';
          text += `${sholatIcon} *Namaz Scheduler*\n`;
          text += `   └ Key: \`Namaz\`\n`;
          text += ` └ Notification waqt Namaz (real-time)\n`;
  
          if (sholatEnabled) {
              const kotaSetting = db.setting('autoSholatKota') || { id: '1301', nama: 'CITY JAKARTA' };
              text += ` └ Location: ${kotaSetting.nama}\n`;
  
              try {
                  const { schedule } = await getTodaySchedule(kotaSetting.id);
                  const times = extractPrayerTimes(schedule);
                  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Jakarta' }));
                  const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
  
                  let nextSholat = null;
                  let nextTime = null;
  
                  for (const [name, time] of Object.entries(times)) {
                      if (time > currentTime && time !== '-') {
                          nextSholat = name.charAt(0).toUpperCase() + name.slice(1);
                          nextTime = time;
                          break;
                      }
                  }
  
                  if (!nextSholat) {
                      nextSholat = 'Imsak';
                      nextTime = times.imsak;
                  }
  
                  text += `   └ Next: ${nextSholat} (${nextTime} WIB)\n`;
              } catch {
                  text += ` └ _Gagal loading jadwal_\n`;
              }
          }
  
          text += `\n`;
          text += `━━━━━━━━━━━━━━━━━━━\n`;
          text += `✅ On: ${status.summary.totalActive + (sholatEnabled ? 1 : 0)}\n`;
          text += `❌ Off: ${status.summary.totalInactive + (!sholatEnabled ? 1 : 0)}\n\n`;
  
          text += `> Istemal karein \`.stopschedule <key>\` ke liye stop\n`;
          text += `> Istemal karein \`.startschedule <key>\` ke liye start`;
  
          await m.reply(text);
      } catch (error) {
          console.error('[CekSchedule Error]', error);
          await m.reply(te(m.prefix, m.command, m.pushName));
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
