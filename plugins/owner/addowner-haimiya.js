// cr: Abdul MD
// owner/addowner — ek file: metadata + code feature (gabungan se engine3/plugins/owner/addowner.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "addowner",
  "command": [
    "setowner",
    "dedown",
    "ownerlist"
  ],
  "category": "owner",
  "desc": "Kelola Bot Owner (mode-aware)",
  "usage": ".addowner <nomor/@tag/reply>",
  "owner": true,
  "group": false,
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
module.exports = __hm.plugin("owner/addowner", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/addowner.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const __hmm0 = require("../../lib/ext/config.e3.js"); const config = __hmDef(__hmm0); const { getOwnerName } = __hmm0;
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { addJadibotOwner, removeJadibotOwner, getJadibotOwners } = require("../../lib/ext/src/lib/haimiya-jadibot-database.js");
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const { isLid, lidToJid, resolveAnyLidToJid, isLidConverted } = require("../../lib/ext/src/lib/haimiya-lid.js");
  const { getGroupMode } = require("../../lib/ext/plugins/e7/group/botmode.js");
  const pluginConfig = {
    name: "addowner",
    alias: ["addown", "setowner", "delowner", "dedown", "ownerlist", "listowner"],
    category: "owner",
    description: "Kelola Bot Owner (mode-aware)",
    usage: ".addowner <number/@tag/reply>",
    example: ".addowner 6281234567890",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  function cleanJid(jid) {
    if (!jid) return null;
    if (isLid(jid)) jid = lidToJid(jid);
    return jid.includes("@") ? jid : jid + "@s.whatsapp.net";
  }
  
  function extractNumber(m) {
    let targetNumber = "";
  
    if (m.quoted) {
      let sender = m.quoted.sender || "";
      if (isLid(sender) || isLidConverted(sender)) {
        sender = resolveAnyLidToJid(sender, m.groupMembers || []);
      }
      targetNumber = sender?.replace(/[^0-9]/g, "") || "";
    } else if (m.mentionedJid?.length) {
      let jid = cleanJid(m.mentionedJid[0]);
      if (isLid(jid) || isLidConverted(jid)) {
        jid = resolveAnyLidToJid(jid, m.groupMembers || []);
      }
      targetNumber = jid?.replace(/[^0-9]/g, "") || "";
    } else if (m.args[0]) {
      targetNumber = m.args[0].replace(/[^0-9]/g, "");
      if (targetNumber.startsWith("08")) {
        targetNumber = "62" + targetNumber.slice(1);
      }
    }
  
    if (targetNumber.startsWith("0")) {
      targetNumber = "62" + targetNumber.slice(1);
    }
  
    if (targetNumber.length > 15) {
      return "";
    }
  
    return targetNumber;
  }
  
  function savePanelConfig() {
    try {
      const configPath = path.join(process.cwd(), "config.js");
      let content = fs.readFileSync(configPath, "utf8");
  
      const ownerPanelsStr = JSON.stringify(config.pterodactyl.ownerPanels || []);
      content = content.replace(
        /ownerPanels:\s*\[.*?\]/s,
        `ownerPanels: ${ownerPanelsStr}`,
      );
  
      const sellersStr = JSON.stringify(config.pterodactyl.sellers || []);
      content = content.replace(/sellers:\s*\[.*?\]/s, `sellers: ${sellersStr}`);
  
      fs.writeFileSync(configPath, content, "utf8");
      return true;
    } catch (e) {
      console.error("[AddOwner] Nakaam to save panel config:", e.message);
      return false;
    }
  }
  
  function removeFromSellers(targetNumber) {
    if (!config.pterodactyl.sellers) return false;
    const idx = config.pterodactyl.sellers.findIndex(
      (s) => String(s).trim() === String(targetNumber).trim(),
    );
    if (idx !== -1) {
      config.pterodactyl.sellers.splice(idx, 1);
      return true;
    }
    return false;
  }
  
  function removeFromOwnerPanels(targetNumber) {
    if (!config.pterodactyl.ownerPanels) return false;
    const idx = config.pterodactyl.ownerPanels.findIndex(
      (s) => String(s).trim() === String(targetNumber).trim(),
    );
    if (idx !== -1) {
      config.pterodactyl.ownerPanels.splice(idx, 1);
      return true;
    }
    return false;
  }
  
  function toMentionJid(value) {
    const number = String(value || "").replace(/[^0-9]/g, "");
    return number ? `${number}@s.whatsapp.net` : null;
  }
  
  async function handler(m, { sock, jadibotId, isJadibot }) {
    const db = getDatabase();
    const cmd = m.command.toLowerCase();
    const groupMode = m.isGroup ? getGroupMode(m.chat, db) : "private";
    const isCpanelMode = m.isGroup && groupMode === "cpanel";
  
    const isAdd = ["addowner", "addown", "setowner"].includes(cmd);
    const isDel = ["delowner", "dedown"].includes(cmd);
    const isList = ["ownerlist", "listowner"].includes(cmd);
  
    if (!config.pterodactyl) config.pterodactyl = {};
    if (!config.pterodactyl.ownerPanels) config.pterodactyl.ownerPanels = [];
    if (!config.pterodactyl.sellers) config.pterodactyl.sellers = [];
    if (!db.data.owner) db.data.owner = [];
  
    if (isList) {
      if (isJadibot && jadibotId) {
        const jbOwners = getJadibotOwners(jadibotId);
        if (jbOwners.length === 0) {
          return m.reply(
            `📋 *ᴅᴀꜰᴛᴀʀ ᴏᴡɴᴇʀ ᴊᴀᴅɪʙᴏᴛ*\n\n> Abhi nahi maujood hai owner Registered.\n> Istemal karein \`${m.prefix}addowner\` ke liye add kar raha.`,
          );
        }
        let txt = `📋 *List Owner JADIBOT* — ${jadibotId}\n\n`;
        const mentions = jbOwners.map(toMentionJid).filter(Boolean);
        jbOwners.forEach((s, i) => {
          const number = String(s || "").replace(/[^0-9]/g, "");
          const name = getOwnerName(number);
          txt += `${i + 1}. 👑 @${number}${name !== "Owner" ? ` — *${name}*` : ""}\n`;
        });
        txt += `\nTotal: *${jbOwners.length}* owner`;
        return m.reply(txt, { mentions });
      } else if (isCpanelMode) {
        const panelOwners = config.pterodactyl.ownerPanels || [];
        const fullOwners = db.data.owner || [];
        const allOwners = [...new Set([...panelOwners, ...fullOwners])];
  
        if (allOwners.length === 0) {
          return m.reply(
            `📋 *ᴅᴀꜰᴛᴀʀ ᴏᴡɴᴇʀ ᴘᴀɴᴇʟ*\n\n> Abhi nahi maujood hai owner panel Registered.`,
          );
        }
        let txt = `📋 *List Owner PANEL*\n\n`;
        const mentions = allOwners.map(toMentionJid).filter(Boolean);
        allOwners.forEach((s, i) => {
          const label =
            panelOwners.includes(s) && fullOwners.includes(s)
              ? "👑🖥️"
              : fullOwners.includes(s)
                ? "👑"
                : "🖥️";
          const number = String(s || "").replace(/[^0-9]/g, "");
          const name = getOwnerName(number);
          txt += `${i + 1}. ${label} @${number}${name !== "Owner" ? ` — *${name}*` : ""}\n`;
        });
        txt += `\nTotal: *${allOwners.length}* owner | 👑 Full, 🖥️ Panel`;
        return m.reply(txt, { mentions });
      } else {
        const configOwners = (config.owner?.number || []).map(String);
        const dbOwners = db.data.owner || [];
        const allOwners = [...new Set([...configOwners, ...dbOwners])];
  
        if (allOwners.length === 0) {
          return m.reply(`📋 *ᴅᴀꜰᴛᴀʀ ᴏᴡɴᴇʀ*\n\n> Abhi nahi maujood hai owner Registered.`);
        }
        let txt = `📋 *List Owner*\n\n`;
        const mentions = allOwners.map(toMentionJid).filter(Boolean);
        allOwners.forEach((s, i) => {
          const number = String(s || "").replace(/[^0-9]/g, "");
          const isMain = configOwners.some(
            (o) => o.replace(/[^0-9]/g, "") === number,
          );
          const isDb = dbOwners.some(
            (o) => String(o).replace(/[^0-9]/g, "") === number,
          );
          const label = isMain && isDb ? "👑⭐" : isMain ? "⭐" : "👑";
          const name = getOwnerName(number);
          txt += `${i + 1}. ${label} @${number}${name !== "Owner" ? ` — *${name}*` : ""}\n`;
        });
        txt += `\nTotal: *${allOwners.length}* owner | ⭐ Main, 👑 Added`;
        return m.reply(txt, { mentions });
      }
    }
  
    const targetNumber = await extractNumber(m);
    const numberFromArgs = !m.quoted && !m.mentionedJid?.length && m.args[0];
    const customName = isAdd
      ? (numberFromArgs ? m.args.slice(1) : m.args).join(" ").trim()
      : "";
  
    if (!targetNumber) {
      return m.reply(
        `👑 *${isAdd ? "ADD" : "DEL"} Owner*\n\n` +
          `Reply/tag/type karein number user\n` +
          `\`Misaal: ${m.prefix}${cmd} 6281234567890\`\n` +
          `\`Ke sath naam: ${m.prefix}${cmd} 6281234567890 NamaOwner\``,
      );
    }
  
    if (targetNumber.length < 10 || targetNumber.length > 15) {
      return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Format number ghalat hai`);
    }
  
    if (isJadibot && jadibotId) {
      if (isAdd) {
        if (addJadibotOwner(jadibotId, targetNumber)) {
          await m.react("👑");
          return m.reply(
            `✅ Kamyab add kar raha hai *${targetNumber}* ke taur par owner jadibot`,
          );
        } else {
          return m.reply(
            `❌ \`${targetNumber}\` ho chuka ban gaya owner Jadibot ye.`,
          );
        }
      } else if (isDel) {
        if (removeJadibotOwner(jadibotId, targetNumber)) {
          await m.react("✅");
          return m.reply(
            `✅ Kamyab delete kar raha *${targetNumber}* se owner jadibot`,
          );
        } else {
          return m.reply(`❌ \`${targetNumber}\` nahi hai owner Jadibot ye.`);
        }
      }
      return;
    }
  
    if (isCpanelMode) {
      if (isAdd) {
        if (config.pterodactyl.ownerPanels.includes(targetNumber)) {
          return m.reply(`❌ \`${targetNumber}\` ho chuka ban gaya owner panel.`);
        }
  
        let roleChanged = "";
        if (removeFromSellers(targetNumber)) {
          roleChanged = `\n> ⚡ Auto-upgrade se Seller Owner ko Panel`;
        }
  
        config.pterodactyl.ownerPanels.push(targetNumber);
        if (savePanelConfig()) {
          await m.react("👑");
          return m.reply(
            `✅ Kamyab add kar raha hai *${targetNumber}* ke taur par owner panel${roleChanged}`,
          );
        } else {
          config.pterodactyl.ownerPanels = config.pterodactyl.ownerPanels.filter(
            (s) => s !== targetNumber,
          );
          return m.reply(`❌ Nakaam save kar raha hai ke config.js`);
        }
      } else if (isDel) {
        const ownerList = config.pterodactyl.ownerPanels || [];
        const found = ownerList.find(
          (o) => String(o).trim() === String(targetNumber).trim(),
        );
        if (!found) {
          return m.reply(
            `❌ \`${targetNumber}\` nahi hai owner panel.\n\n> Current list: ${ownerList.join(", ") || "empty"}`,
          );
        }
        config.pterodactyl.ownerPanels = ownerList.filter(
          (s) => String(s).trim() !== String(targetNumber).trim(),
        );
        if (savePanelConfig()) {
          await m.react("✅");
          return m.reply(
            `✅ Kamyab delete kar raha *${targetNumber}* se owner panel`,
          );
        } else {
          return m.reply(`❌ Nakaam save kar raha hai ke config.js`);
        }
      }
    } else {
      if (isAdd) {
        if (db.data.owner.includes(targetNumber)) {
          return m.reply(`❌ \`${targetNumber}\` ho chuka ban gaya full owner.`);
        }
  
        let roleChanged = "";
        if (removeFromSellers(targetNumber)) {
          roleChanged = `\n> ⚡ Auto-upgrade se Seller`;
          savePanelConfig();
        }
        if (removeFromOwnerPanels(targetNumber)) {
          roleChanged = `\n> ⚡ Auto-upgrade se Panel Owner`;
          savePanelConfig();
        }
  
        db.data.owner.push(targetNumber);
        if (customName) {
          const nameMap = db.setting("ownerNames") || {};
          nameMap[targetNumber] = customName;
          db.setting("ownerNames", nameMap);
        }
        db.save();
  
        const displayName = customName || getOwnerName(targetNumber);
        await m.react("👑");
        return m.reply(
          `✅ Kamyab add kar raha hai *${targetNumber}* ke taur par full owner${customName ? ` (${customName})` : ""}${roleChanged}`,
        );
      } else if (isDel) {
        const index = db.data.owner.indexOf(targetNumber);
        if (index === -1) {
          return m.reply(`❌ \`${targetNumber}\` nahi hai full owner.`);
        }
  
        db.data.owner.splice(index, 1);
        const nameMap = db.setting("ownerNames") || {};
        delete nameMap[targetNumber];
        db.setting("ownerNames", nameMap);
        db.save();
  
        await m.react("✅");
        return m.reply(`✅ Kamyab delete kar raha *${targetNumber}* se full owner`);
      }
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "removeFromSellers", { enumerable: true, get: () => removeFromSellers });
  Object.defineProperty(__hmExports, "removeFromOwnerPanels", { enumerable: true, get: () => removeFromOwnerPanels });
  return __hmExports
})
