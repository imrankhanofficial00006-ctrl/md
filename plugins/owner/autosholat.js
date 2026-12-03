// cr: Abdul MD
// owner/autosholat — ek file: metadata + code feature (gabungan se engine3/plugins/owner/autosholat.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "autosholat",
  "command": [
    "autosholat",
    "autoadzan"
  ],
  "category": "owner",
  "desc": "Toggle Reminder Namaz Timings automatic ke sath audio Azan aur band karein Group",
  "usage": ".autosholat on/off/status/City <nama>",
  "owner": true,
  "group": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/autosholat", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/autosholat.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const timeHelper = __hmNs(require("../../lib/ext/src/lib/haimiya-time.js"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const { getTodaySchedule, extractPrayerTimes, searchKota } = require("../../lib/ext/src/lib/haimiya-sholat-api.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
    name: "autosholat",
    alias: ["sholat", "autoadzan"],
    category: "owner",
    description: "Toggle Reminder waqt Namaz automatic ke sath audio Azan aur band karein group",
    usage: ".autosholat on/off/status/City <naam>",
    example: ".autosholat on",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  const AUDIO_ADZAN = "https://media.vocaroo.com/mp3/1ofLT2YUJAjQ";
  
  async function handler(m, { sock, db }) {
    const args = m.args[0]?.toLowerCase();
    const database = getDatabase();
    
    if (!args || args === "status") {
      const status = database.setting("autoSholat") ? "Active ✅" : "Inactive ❌";
      const closeGroup = database.setting("autoSholatCloseGroup") ? "Ya ✅" : "Nahi ❌";
      const duration = database.setting("autoSholatDuration") || 5;
      const kotaSetting = database.setting("autoSholatKota") || { id: "1301", nama: "CITY JAKARTA" };
      
      let jadwalText = "";
      try {
        const jadwalData = await getTodaySchedule(kotaSetting.id);
        const times = extractPrayerTimes(jadwalData);
        for (const [nama, waktu] of Object.entries(times)) {
          jadwalText += `- **${nama.charAt(0).toUpperCase() + nama.slice(1)}**: ${waktu}\n`;
        }
      } catch {
        jadwalText = "- Failed! Load nahi ho saka Schedule se MyQuran\n";
      }
  
      return m.reply(
        `🕌 **Auto Namaz - System Reminder Waqt Beribadah**\n\n` +
        `System waqt ye ho chuka configured ke liye helping aap aur para member group yaad kar raha hai waqt beribadah khud-ba-khud. Neeche diye gaye hai settings jo ho raha walking:\n\n` +
        `- **Status Reminder**: ${status}\n` +
        `- **Penutupan Group Automatic**: ${closeGroup}\n` +
        `- **Duration Penutupan**: ${duration} minute\n` +
        `- **Location Reminder Waqt Ye**: ${kotaSetting.nama}\n\n` +
        `**Namaz Schedule Din Ye:**\n` +
        jadwalText + `\n` +
        `**Guide Settings Feature:**\n` +
        `- Type karein \`${m.prefix}autosholat on\` ke liye enabling System Reminder.\n` +
        `- Type karein \`${m.prefix}autosholat off\` ke liye OFF kar raha hai System Reminder.\n` +
        `- Type karein \`${m.prefix}autosholat close on\` ya \`off\` ke liye menyalakan/OFF kar raha hai feature band karein group automatic.\n` +
        `- Type karein \`${m.prefix}autosholat duration <number>\` ke liye menentukan kitna purana group hoga closed (mein minute).\n` +
        `- Type karein \`${m.prefix}autosholat City <naam daerah>\` ke liye menyinkronkan waqt Namaz ke sath Area jo aap chunein.\n\n` +
        `_Semua Schedule taken taur par presisi aur seedha se pusat data MyQuran API._`
      );
    }
  
    if (args === "on") {
      database.setting("autoSholat", true);
      await m.react("✅");
      const kota = database.setting("autoSholatKota") || { nama: "CITY JAKARTA" };
      return m.reply(
        `✅ **System Reminder Namaz Kamyab Enabled!**\n\n` +
        `Shuru karein abhi, main hoga send kar raha hai paigham Notice beserta rekaman audio Azan exact waqt waqt Namaz pahuncha. Tamam maloomat disesuaikan ke sath zona waqt mein **${kota.nama}** ya!`
      );
    }
  
    if (args === "off") {
      database.setting("autoSholat", false);
      await m.react("❌");
      return m.reply(
        `❌ **System Reminder Namaz Disabled.**\n\n` +
        `Baiklah, main nahi hoga dobara menyiarkan Namaz Schedule aur memutarkan audio Azan khud-ba-khud Group mein-group.`
      );
    }
  
    if (args === "close") {
      const subArg = m.args[1]?.toLowerCase();
      if (subArg === "on") {
        database.setting("autoSholatCloseGroup", true);
        await m.react("🔒");
        return m.reply(
          `🔒 **Feature Band karein Group Automatic Enabled!**\n\n` +
          `Waqt waqt Namaz pahuncha, main hoga khud-ba-khud close kar raha hai Access obrolan group agar sab kuch sakta hai fokus beribadah pehle. Awesome, na?`
        );
      }
      if (subArg === "off") {
        database.setting("autoSholatCloseGroup", false);
        await m.react("🔓");
        return m.reply(
          `🔓 **Feature Band karein Group Automatic Turned OFF.**\n\n` +
          `Abhi group nahi hoga closed waqt azan berkumandang, is liye obrolan sakta hai lagatar walking baghair obstacle.`
        );
      }
      return m.reply(`Oh, Sorry. Formatnya thora keliru. Meherbani kar ke istemal karein \`${m.prefix}autosholat close on\` ya \`${m.prefix}autosholat close off\`.`);
    }
  
    if (args === "duration") {
      const duration = parseInt(m.args[1]);
      if (isNaN(duration) || duration < 1 || duration > 60) {
        return m.reply(`Tolong daalein number darmiyan 1 pahunch gaya 60 ke liye Duration penutupan group (mein minute).`);
      }
      database.setting("autoSholatDuration", duration);
      await m.react("⏱️");
      return m.reply(
        `⏱️ **Duration Penutupan Group Ho chuka Updated!**\n\n` +
        `Baad mein, Access obrolan Group mein hoga locked hai dauran **${duration} minute** berturut-turut par har Namaz Schedule pehle kubuka wapis khud-ba-khud.`
      );
    }
  
    if (args === "kota") {
      const kotaName = m.args.slice(1).join(" ").trim();
      if (!kotaName) {
        return m.reply(`Tolong batayein naam kotanya bhi! For Example, \`${m.prefix}autosholat City Surabaya\`.`);
      }
      await m.react("🔍");
      try {
        const result = await searchKota(kotaName);
        if (!result) {
          return m.reply(`Aduh, main ho chuka talash kar raha database mein MyQuran lekin naam Area **${kotaName}** nahi sakta hai kutemukan. Koshish karein naam City jo doosra?`);
        }
        database.setting("autoSholatKota", {
          id: result.id,
          nama: result.lokasi,
        });
        await m.react("📍");
        return m.reply(
          `📍 **Location Reminder Kamyab Updated!**\n\n` +
          `Tamam Namaz Schedule abhi ho chuka dikalibrasi repeat ke liye menyesuaikan ke sath Region **${result.lokasi}**.`
        );
      } catch (e) {
        await m.reply(te(m.prefix, m.command, m.pushName));
      }
    }
  
    return m.reply(`Command jo aap daalein kam exact. Aap sakta hai use kar raha hai parameter jaise \`on\`, \`off\`, \`status\`, \`close\`, \`duration\`, ya \`City\`.`);
  }
  
  async function runAutoSholat(sock) {
    const db = getDatabase();
    if (!db.setting("autoSholat")) return;
    
    const kotaSetting = db.setting("autoSholatKota") || {
      id: "1301",
      nama: "CITY JAKARTA",
    };
    
    let times;
    try {
      const jadwalData = await getTodaySchedule(kotaSetting.id);
      times = extractPrayerTimes(jadwalData);
    } catch {
      return;
    }
    
    const JADWAL = {
      subuh: times.subuh,
      dzuhur: times.dzuhur,
      ashar: times.ashar,
      maghrib: times.maghrib,
      isya: times.isya,
    };
    
    const timeNow = timeHelper.getCurrentTimeString();
    if (!global.autoSholatLock) global.autoSholatLock = {};
    
    for (const [sholat, waktu] of Object.entries(JADWAL)) {
      if (waktu === "-") continue;
      
      if (timeNow === waktu && !global.autoSholatLock[sholat]) {
        global.autoSholatLock[sholat] = true;
        try {
          global.isFetchingGroups = true;
          const groupsObj = await sock.groupFetchAllParticipating();
          global.isFetchingGroups = false;
          
          const groupList = Object.keys(groupsObj);
          const closeGroup = db.setting("autoSholatCloseGroup") || false;
          const duration = db.setting("autoSholatDuration") || 5;
  
          for (const jid of groupList) {
            const groupData = db.data?.groups?.[jid] || {};
            if (groupData.notifSholat === false) continue;
            
            try {
              const caption =
                `🕌 **Notice Waqt Namaz ${sholat.toUpperCase()}** 🕌\n\n` +
                `Ho chuka saatnya mengistirahatkan sejenak urusan duniamu! Waqt ke liye menunaikan Ibadat Namaz **${sholat}** ho chuka pahuncha ke liye Region **${kotaSetting.nama}** aur sekitarnya (tepatnya par hit **${waktu} WIB**).\n\n` +
                `Chalein segarkan thought, lein air wudhu, aur hampiri panggilan suci-. Mubarak menunaikan Ibadat Namaz! 🤲\n\n` +
                (closeGroup ? `_Sebagai Shape penghormatan, System hoga close kar raha hai obrolan group ye ke liye temporary waqt (dauran ${duration} minute)._` : "");
              
              const msgTeks = await sock.sendMessage(jid, {
                text: caption,
              });
  
              await sock.sendMessage(jid, {
                audio: { url: AUDIO_ADZAN },
                mimetype: "audio/mpeg",
                ptt: false,
              }, { quoted: msgTeks });
  
              if (closeGroup) {
                await sock.groupSettingUpdate(jid, "announcement");
              }
              await new Promise((res) => setTimeout(res, 500));
            } catch (e) {
              console.log(`Bhejne mein nakami hui paigham Namaz Group mein ${jid}:`, e.message);
            }
          }
          
          if (closeGroup) {
            setTimeout(async () => {
              for (const jid of groupList) {
                try {
                  await sock.groupSettingUpdate(jid, "not_announcement");
                  await sock.sendMessage(jid, {
                    text: `✅ **Waqt Penutupan Ho chuka Ended**\n\nSession Ibadat Namaz **${sholat}** ho chuka usai. Obrolan group abhi ho chuka kubuka wapis khud-ba-khud. Mubarak continue kar raha hai Activity wapis!`,
                  });
                  await new Promise((res) => setTimeout(res, 600));
                } catch (e) {
                  console.log(`Nakaam open kar raha hai obrolan group ${jid}:`, e.message);
                }
              }
              console.log(`Khatam mereset pembukaan tamam group.`);
            }, duration * 60 * 1000);
          }
          
          console.log(`Penyiaran Azan ${sholat} kamyab kiya jata hai ke ${groupList.length} group taur par paralel.`);
        } catch (error) {
          global.isFetchingGroups = false;
          console.error("Available error par eksekutor:", error.message);
        }
        
        setTimeout(() => {
          delete global.autoSholatLock[sholat];
        }, 2 * 60 * 1000);
      }
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "runAutoSholat", { enumerable: true, get: () => runAutoSholat });
  Object.defineProperty(__hmExports, "AUDIO_ADZAN", { enumerable: true, get: () => AUDIO_ADZAN });
  return __hmExports
})
