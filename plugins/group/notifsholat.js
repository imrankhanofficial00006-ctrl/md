// cr: Abdul MD
// group/notifsholat — ek file: metadata + code feature (gabungan se engine3/plugins/group/notifsholat.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "notifsholat",
  "command": [
    "notifsholat",
    "notifsolat"
  ],
  "category": "group",
  "desc": "Toggle Notification Namaz ke liye Group ye",
  "usage": ".notifsholat on/off",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/notifsholat", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/notifsholat.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
      name: 'notifsholat',
      alias: ['notifsolat'],
      category: 'group',
      description: 'Toggle Notification Namaz ke liye group ye',
      usage: '.notifsholat on/off',
      example: '.notifsholat on',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  };
  
  function handler(m, { sock, db }) {
      if (!m.isAdmin && !m.isOwner) {
          return m.reply(`❌ Sirf admin group jo sakta hai use kar raha hai feature ye`);
      }
  
      const args = m.args[0]?.toLowerCase();
      const group = db.getGroup(m.chat) || {};
      const globalDb = getDatabase();
      const kotaSetting = globalDb.setting('autoSholatKota') || { nama: 'CITY JAKARTA' };
  
      if (!['on', 'off'].includes(args)) {
          const isGlobalActive = globalDb.setting('autoSholat') || false;
          const statusGlobal = isGlobalActive ? '✅ ACTIVE' : '❌ INACTIVE';
          const statusGrup = group.notifSholat !== false ? '✅ ACTIVE' : '❌ INACTIVE';
          
          return m.reply(
              `🕌 *REMINDER Waqt NAMAZ*\n\n` +
              `Status Global: *${statusGlobal}* (Se Owner)\n` +
              `Status Group: *${statusGrup}*\n` +
              `Location: *${kotaSetting.nama}*\n\n` +
              `*Settings Group:*\n` +
              `• *${m.prefix}notifsholat on* — On karein notif Group mein ye\n` +
              `• *${m.prefix}notifsholat off* — Off karein notif Group mein ye\n\n` +
              `*METHOD WORK:*\n` +
              `1. Send kar raha hai mp3 Azan & tasveer Schedule waqt dakhil hon waqt Namaz\n` +
              `2. Following Schedule real-time se myquran.com\n` +
              `3. Agar Status Global Off, group nahi hoga bheja gaya Azan agarche Status Group On.\n` +
              `4. Agar group mehsoos kar raha hai terganggu, admin sakta hai OFF kar raha hai sirf ke liye group ye.`
          );
      }
  
      if (args === 'on') {
          group.notifSholat = true;
          db.setGroup(m.chat, group);
          return m.reply(`✅ *ɴᴏᴛɪꜰ sʜᴏʟᴀᴛ ᴅɪᴀᴋᴛɪꜰᴋᴀɴ*\n\n> Group ye hoga received Reminder waqt Namaz\n> Location: ${kotaSetting.nama}`);
      }
  
      if (args === 'off') {
          group.notifSholat = false;
          db.setGroup(m.chat, group);
          return m.reply(`❌ *ɴᴏᴛɪꜰ sʜᴏʟᴀᴛ ᴅɪɴᴏɴᴀᴋᴛɪꜰᴋᴀɴ*`);
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
