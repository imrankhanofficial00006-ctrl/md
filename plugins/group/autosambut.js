// cr: Abdul MD
// owner/autosambut — ek file: metadata + code feature (gabungan se engine3/plugins/owner/autosambut.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "autosambut",
  "command": [
    "autosambut",
    "sambutowner"
  ],
  "category": "group",
  "desc": "Setting Feature sambutan automatic waqt owner appeared ke baad purana idle",
  "usage": ".autosambut on/off/delay/add/del/list",
  "owner": true,
  "group": true,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/autosambut", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/autosambut.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const pluginConfig = {
    name: "autosambut",
    alias: ["sambutowner"],
    category: "group",
    description: "Setting feature sambutan automatic waqt owner appeared baad purana idle",
    usage: ".autosambut on/off/delay/add/del/list",
    example: ".autosambut on",
    isOwner: true,
    isGroup: true,
    cooldown: 3,
    isEnabled: true,
  };
  
  function parseTime(str) {
    const match = str.match(/^([\d.]+)([a-zA-Z]+)$/);
    if (!match) return null;
    const val = parseFloat(match[1]);
    const unit = match[2].toLowerCase();
  
    if (unit.startsWith('s')) return val * 1000;
    if (unit.startsWith('m')) return val * 60 * 1000;
    if (unit.startsWith('h')) return val * 60 * 60 * 1000;
    if (unit.startsWith('d')) return val * 24 * 60 * 60 * 1000;
    if (unit.startsWith('w')) return val * 7 * 24 * 60 * 60 * 1000;
    if (unit.startsWith('y')) return val * 365 * 24 * 60 * 60 * 1000;
    return null;
  }
  
  function formatTime(ms) {
    if (ms < 60000) return `${ms / 1000} second`;
    if (ms < 3600000) return `${ms / 60000} minute`;
    if (ms < 86400000) return `${ms / 3600000} jam`;
    if (ms < 604800000) return `${ms / 86400000} Day`;
    return `${ms / 86400000} Day`;
  }
  
  async function handler(m, { sock, db }) {
    const args = m.args || [];
    const action = args[0]?.toLowerCase();
    const isGlobal = args.includes("--global");
  
    const database = getDatabase();
    let groupData = database.getGroup(m.chat) || {};
    if (!groupData.autoSambut) {
      groupData.autoSambut = {
        enabled: false,
        delayMs: 2 * 60 * 60 * 1000,
        pesanList: ["Halo {user}! Selamat datang kembali 🙇‍♂️"],
        lastChats: {}
      };
      database.setGroup(m.chat, { autoSambut: groupData.autoSambut });
    }
    if (groupData.autoSambut.pesan !== undefined) {
      if (!groupData.autoSambut.pesanList) {
        groupData.autoSambut.pesanList = [groupData.autoSambut.pesan];
      }
      delete groupData.autoSambut.pesan;
      database.setGroup(m.chat, { autoSambut: groupData.autoSambut });
    }
    // Fallback
    if (!Array.isArray(groupData.autoSambut.pesanList) || groupData.autoSambut.pesanList.length === 0) {
      groupData.autoSambut.pesanList = ["Halo {user}! Selamat datang kembali 🙇‍♂️"];
    }
  
    if (!action) {
      const status = groupData.autoSambut.enabled ? "Active ✅" : "Inactive ❌";
      const delayMs = groupData.autoSambut.delayMs || 7200000;
      const totalPesan = groupData.autoSambut.pesanList.length;
  
      return m.reply(
        `⚠️ *SYSTEM AUTO SAMBUT*\n\n` +
        `System automatic menyambut owner Group mein randomly jab owner appeared baad purana idle.\n` +
        `Status: *${status}*\n` +
        `Limit Waqt Idle: *${formatTime(delayMs)}*\n` +
        `Amount Paigham Random: *${totalPesan} Sapaan*\n\n` +
        `*USAGE Bunyadi:*\n` +
        `• *${m.prefix}autosambut on/off* — ON kar raha hai/OFF kar raha hai feature Group mein ye\n` +
        `• *${m.prefix}autosambut delay <waqt>* — Change limit waqt idle\n\n` +
        `*Settings Paigham RANDOM (LIST):*\n` +
        `• *${m.prefix}autosambut list* — Dekh raha hai sab sapaan jo ho chuka registered\n` +
        `• *${m.prefix}autosambut add <text>* — Add kar raha text sambutan naya ke list\n` +
        `• *${m.prefix}autosambut del <number>* — Delete kar raha paigham par number order khaas\n\n` +
        `*EXPLANATION Sirf:*\n` +
        `1. Istemal karein format waqt: *s* (second), *m* (minute), *h* (ghanta), *d* (din). Misaal: *${m.prefix}autosambut delay 30m*\n` +
        `2. Istemal karein *{name}* ke liye mentioning pushname owner, aur *{user}* ke liye me-mention owner.\n` +
        `3. Agar aap add kar raha hai atribut *--global* mein end har command, toh settings Group mein *ye* hoga seedha dicopy ke Sab group jo bot singgahi!`
      );
    }
  
    if (action === "on" || action === "off") {
      const isEnable = action === "on";
      if (isGlobal) {
        const groups = await sock.groupFetchAllParticipating();
        let count = 0;
        for (const jid of Object.keys(groups)) {
          let gData = database.getGroup(jid) || {};
          gData.autoSambut = {
            enabled: isEnable,
            delayMs: groupData.autoSambut.delayMs,
            pesanList: [...groupData.autoSambut.pesanList],
            lastChats: {}
          };
          database.setGroup(jid, { autoSambut: gData.autoSambut });
          count++;
        }
        return m.reply(`${isEnable ? '✅' : '❌'} *Feature Auto Sambut Global ${isEnable ? 'Enabled' : 'Disabled'}!*\n\nTamam group (${count}) abhi use kar raha hai System sapaan jo sama ke sath group ye.`);
      }
  
      groupData.autoSambut.enabled = isEnable;
      database.setGroup(m.chat, { autoSambut: groupData.autoSambut });
      return m.reply(isEnable ? `✅ *Feature Auto Sambut Enabled!*` : `❌ *Feature Auto Sambut Disabled.*`);
    }
  
    if (action === "delay") {
      const timeInput = args[1];
      if (!timeInput) return m.reply(`Tolong dein waqt! Misaal: \`${m.prefix}autosambut delay 2h\``);
  
      const parsedMs = parseTime(timeInput);
      if (!parsedMs) {
        return m.reply(`Format waqt nahi recognized. Istemal karein number aur akhiran s, m, h, d, w, y. Misaal: \`2h\` (2 ghanta), \`30m\` (30 minute).`);
      }
  
      if (isGlobal) {
        const groups = await sock.groupFetchAllParticipating();
        let count = 0;
        for (const jid of Object.keys(groups)) {
          let gData = database.getGroup(jid) || {};
          gData.autoSambut = {
            enabled: groupData.autoSambut.enabled,
            delayMs: parsedMs,
            pesanList: [...groupData.autoSambut.pesanList],
            lastChats: {}
          };
          database.setGroup(jid, { autoSambut: gData.autoSambut });
          count++;
        }
        return m.reply(`⏱️ *Delay Auto Sambut Global Tabdeel kiya gaya ke ${formatTime(parsedMs)} ke liye ${count} group!*`);
      }
  
      groupData.autoSambut.delayMs = parsedMs;
      database.setGroup(m.chat, { autoSambut: groupData.autoSambut });
      return m.reply(`⏱️ *Delay Auto Sambut Tabdeel kiya gaya!*\n\nAbhi bot hoga menyambutmu baad aap nahi typing kar rahe hain kuch bhi Group mein ye dauran *${formatTime(parsedMs)}* berturut-turut.`);
    }
  
    if (action === "list") {
      let listText = `📜 *List Paigham AUTO SAMBUT*\n\nTotal maujood hai *${groupData.autoSambut.pesanList.length}* sapaan Random jo Registered Group mein ye:\n\n`;
      groupData.autoSambut.pesanList.forEach((text, index) => {
        listText += `*${index + 1}.* ${text}\n\n`;
      });
      listText += `_Gunakan \`${m.prefix}autosambut del <number>\` ke liye delete kar raha ghalat ek._`;
      return m.reply(listText);
    }
  
    if (action === "add") {
      const newMsg = args.slice(1).filter(v => v !== '--global').join(" ").trim();
      if (!newMsg) {
        return m.reply(`Tolong daalein text sambutannya.\nMisaal: \`${m.prefix}autosambut add Salam bosku {user}!\``);
      }
  
      groupData.autoSambut.pesanList.push(newMsg);
      database.setGroup(m.chat, { autoSambut: groupData.autoSambut });
  
      if (isGlobal) {
        const groups = await sock.groupFetchAllParticipating();
        let count = 0;
        for (const jid of Object.keys(groups)) {
          let gData = database.getGroup(jid) || {};
          gData.autoSambut = {
            enabled: groupData.autoSambut.enabled,
            delayMs: groupData.autoSambut.delayMs,
            pesanList: [...groupData.autoSambut.pesanList],
            lastChats: {}
          };
          database.setGroup(jid, { autoSambut: gData.autoSambut });
          count++;
        }
        return m.reply(`💬 *Paigham Naya Shamil kiya gaya ke List Global (${count} group)!*\n\nMessage Registered:\n"${newMsg}"`);
      }
  
      return m.reply(`💬 *Paigham Naya Kamyab Shamil kiya gaya!*\nAbhi maujood hai ${groupData.autoSambut.pesanList.length} sapaan Random mein mein list.`);
    }
  
    if (action === "del") {
      const indexInput = parseInt(args[1]);
      if (isNaN(indexInput) || indexInput < 1 || indexInput > groupData.autoSambut.pesanList.length) {
        return m.reply(`Tolong daalein number order paigham jo valid.\nDekhein list number ke sath \`${m.prefix}autosambut list\`.`);
      }
      if (groupData.autoSambut.pesanList.length <= 1) {
        return m.reply(`Nakaam delete kiya gaya! Zaroori hai maujood hai Min 1 paigham mein mein list sapaan group ye.`);
      }
  
      const removedMsg = groupData.autoSambut.pesanList.splice(indexInput - 1, 1)[0];
      database.setGroup(m.chat, { autoSambut: groupData.autoSambut });
  
      if (isGlobal) {
        const groups = await sock.groupFetchAllParticipating();
        let count = 0;
        for (const jid of Object.keys(groups)) {
          let gData = database.getGroup(jid) || {};
          gData.autoSambut = {
            enabled: groupData.autoSambut.enabled,
            delayMs: groupData.autoSambut.delayMs,
            pesanList: [...groupData.autoSambut.pesanList],
            lastChats: {}
          };
          database.setGroup(jid, { autoSambut: gData.autoSambut });
          count++;
        }
        return m.reply(`🗑️ *Paigham Kamyab Delete kiya gaya Taur par Global (${count} group)!*\n\nTerhapus:\n"${removedMsg}"`);
      }
  
      return m.reply(`🗑️ *Paigham Kamyab Delete kiya gaya!*\n\nDeleted:\n"${removedMsg}"\nRemaining list sapaan: ${groupData.autoSambut.pesanList.length}`);
    }
  
    if (action === "pesan") {
      return m.reply(`⚠️ Command \`paigham\` ho chuka usang aur digantikan ki taraf se System Random.\nPlease istemal karein \`${m.prefix}autosambut add <text>\` ke liye add kar raha hai sapaan, ya \`${m.prefix}autosambut list\` ke liye dekh raha hai list sapaan.`);
    }
  
    return m.reply(`Command ghalat hai. Koshish karein type karein \`${m.prefix}autosambut\` baghair embel-embel ke liye dekh raha hai Book panduannya.`);
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
