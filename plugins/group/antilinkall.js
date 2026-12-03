// cr: Abdul MD
// group/antilinkall — ek file: metadata + code feature (gabungan se engine3/plugins/group/antilinkall.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "antilinkall",
  "command": [
    "antilinkall",
    "alall",
    "antialllink"
  ],
  "category": "group",
  "desc": "Anti tamam Type link (deteksi domain extension)",
  "usage": ".antilinkall <on/off/metode> [kick/remove]",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": true,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/antilinkall", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/antilinkall.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const pluginConfig = {
    name: "antilinkall",
    alias: ["alall", "antialllink"],
    category: "group",
    description: "Anti sab Type link (deteksi domain extension)",
    usage: ".antilinkall <on/off/metode> [kick/remove]",
    example: ".antilinkall on",
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
    isAdmin: true,
    isBotAdmin: true,
  };
  
  function handler(m, { sock }) {
    const db = getDatabase();
    const option = m.text?.toLowerCase()?.trim();
  
    if (!option) {
      const groupData = db.getGroup(m.chat) || {};
      const status = groupData.antilinkall || "off";
      const mode = groupData.antilinkallMode || "remove";
  
      return m.reply(
        `🔗 *Antilink All*\n\n` +
          `> Status: *${status === "on" ? "Active ✅" : "Inactive ❌"}*\n` +
          `> Mode: *${mode.toUpperCase()}*\n\n` +
          `*DETEKSI:*\n` +
          `> • https:// / http:// (ke sath protokol)\n` +
          `> • www. (subdomain)\n` +
          `> • Domain extension (.com, .id, .io, .net, wagera)\n` +
          `> • Shortlink (bit.ly, t.me, tinyurl, wagera)\n\n` +
          `*PENGGUNAAN:*\n` +
          `> *${m.prefix}antilinkall on* — On karein\n` +
          `> *${m.prefix}antilinkall off* — Off karein\n` +
          `> *${m.prefix}antilinkall Method kick* — Mode kick user\n` +
          `> *${m.prefix}antilinkall Method remove* — Mode delete karein paigham`
      );
    }
  
    if (option === "on") {
      db.setGroup(m.chat, { antilinkall: "on" });
      return m.reply(
        `✅ *Antilink All On*\n\n` +
          `> Sab link hoga dideteksi automatic\n> Mendeteksi domain extension, nahi hai sirf http/https`
      );
    }
  
    if (option === "off") {
      db.setGroup(m.chat, { antilinkall: "off" });
      return m.reply(`❌ *Antilink All Off*\n\n> Link nahi hoga difilter dobara`);
    }
  
    if (option.startsWith("metode")) {
      const method = m.args?.[1]?.toLowerCase();
      if (method === "kick") {
        db.setGroup(m.chat, { antilinkall: "on", antilinkallMode: "kick" });
        return m.reply(
          `✅ *Antilink All — Mode Kick*\n\n> User jo bhejein link hoga mein-kick`
        );
      } else if (method === "remove" || method === "delete") {
        db.setGroup(m.chat, { antilinkall: "on", antilinkallMode: "remove" });
        return m.reply(
          `✅ *Antilink All — Mode Delete*\n\n> Paigham ke sath link hoga delete kiya gaya`
        );
      } else {
        return m.reply(
          `❌ *Method Nahi Valid*\n\n> Istemal karein *kick* ya *remove*\n> Misaal: *${m.prefix}antilinkall Method kick*`
        );
      }
    }
  
    if (option === "kick") {
      db.setGroup(m.chat, { antilinkall: "on", antilinkallMode: "kick" });
      return m.reply(
        `✅ *Antilink All — Mode Kick*\n\n> User jo bhejein link hoga mein-kick`
      );
    }
  
    if (option === "remove" || option === "delete") {
      db.setGroup(m.chat, { antilinkall: "on", antilinkallMode: "remove" });
      return m.reply(
        `✅ *Antilink All — Mode Delete*\n\n> Paigham ke sath link hoga delete kiya gaya`
      );
    }
  
    return m.reply(
      `❌ *Option Nahi Valid*\n\n> Istemal karein *on*, *off*, *Method kick*, ya *Method remove*`
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
