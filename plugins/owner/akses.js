// cr: Abdul MD
// owner/Access — ek file: metadata + code feature (gabungan se engine3/plugins/owner/Access.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "Access",
  "command": [
    "akses",
    "addakses",
    "delakses",
    "listakses",
    "addaccess",
    "delaccess",
    "listaccess"
  ],
  "category": "owner",
  "desc": "Grant temporary/permanent command access to users",
  "usage": ".addakses <cmd> <duration> <user>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/akses", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/akses.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const ms = __hmDef(require("ms"));
  const pluginConfig = {
    name: "akses",
    alias: [
      "addakses",
      "delakses",
      "listakses",
      "addaccess",
      "delaccess",
      "listaccess",
    ],
    category: "owner",
    description: "Grant temporary/permanent command access to users",
    usage: ".addakses <cmd> <duration> <user>",
    example: ".addakses addowner 30d @user",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 0,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock, plugins }) {
    const db = getDatabase();
    const cmd = m.command.toLowerCase();
    const isAdd = ["addakses", "addaccess"].includes(cmd);
    const isDel = ["delakses", "delaccess"].includes(cmd);
    const isList = ["listakses", "listaccess"].includes(cmd);
    let target = m.mentionedJid?.[0];
    if (!target && m.quoted) target = m.quoted.sender;
    if (!target && m.args.length > 0) {
      for (const arg of m.args) {
        if (/^\d{5,15}$/.test(arg)) {
          target = arg + "@s.whatsapp.net";
          break;
        } else if (/^@\d+/.test(arg)) {
          target = arg.replace("@", "") + "@s.whatsapp.net";
          break;
        }
      }
    }
    let commandTarget = null;
    let durationTarget = null;
    if (isAdd) {
      if (!target)
        return m.reply(
          `❌ *Target Ghalat*\n\nTag user / Reply chat / Likhein number target`,
        );
      const cleanArgs = m.args.filter(
        (a) => !a.includes("@") && !/^\d{10,}$/.test(a),
      );
      if (cleanArgs.length < 2) {
        return m.reply(
          `⚠️ *Format Ghalat*\n\n` +
            `Format: \`${m.prefix}addakses <command> <durasi> <target>\`\n\n` +
            `*Contoh:*\n` +
            `> \`${m.prefix}addakses addowner 30d @user\` (30 Din)\n` +
            `> \`${m.prefix}addakses unban permanent @user\` (Selamanya)\n\n` +
            `*Duration Support:* 1h, 1d, 30d, 1y`,
        );
      }
      commandTarget = cleanArgs[0].toLowerCase();
      durationTarget = cleanArgs[1].toLowerCase();
    }
  
    const user = db.getUser(target) || {};
    if (!user.access) user.access = [];
    if (isList) {
      if (!target) target = m.sender;
      const targetData = db.getUser(target) || {};
      const accessList = targetData.access || [];
      const now = Date.now();
      const activeAccess = accessList.filter(
        (a) => a.expired === null || a.expired > now,
      );
      if (activeAccess.length !== accessList.length) {
        targetData.access = activeAccess;
        db.setUser(target, targetData);
      }
  
      if (activeAccess.length === 0) {
        return m.reply(
          `📊 *ᴜsᴇʀ ᴀᴄᴄᴇss*\n\nTarget: @${target.split("@")[0]}\nStatus: *Nahi ke paas hai Access sirf*`,
          {
            mentions: sock.parseMention(`@${target.split("@")[0]}`),
          },
        );
      }
  
      let txt = `📊 *ᴜsᴇʀ ᴀᴄᴄᴇss*\n\n`;
      txt += `Target: @${target.split("@")[0]}\n`;
      txt += `Total: *${activeAccess.length}* commands\n`;
      txt += `━━━━━━━━━━━━━━━\n\n`;
  
      activeAccess.forEach((acc, i) => {
        let expiredTxt = "♾️ Permanent";
        if (acc.expired) {
          const timeLeft = acc.expired - now;
          if (timeLeft > 0) {
            expiredTxt = "🕕 " + ms(timeLeft, { long: true });
          } else {
            expiredTxt = "🔴 Expired";
          }
        }
  
        txt += `${i + 1}. *${acc.cmd}*\n`;
        txt += `   └ ${expiredTxt}\n`;
      });
  
      return m.reply(txt, { mentions: [target] });
    }
    if (isAdd) {
      let expiredTime = null;
      if (durationTarget !== "permanent" && durationTarget !== "perm") {
        try {
          const durationMs = ms(durationTarget);
          if (!durationMs)
            return m.reply(`❌ Format Duration ghalat! Istemal karein: 1h, 1d, 30d`);
          expiredTime = Date.now() + durationMs;
        } catch {
          return m.reply(`❌ Format Duration nahi recognized!`);
        }
      }
  
      const existingIdx = user.access.findIndex((a) => a.cmd === commandTarget);
      if (existingIdx !== -1) {
        user.access[existingIdx].expired = expiredTime;
        db.setUser(target, user);
        return m.reply(
          `✅ *ᴀᴋsᴇs ᴅɪᴘᴇʀʙᴀʀᴜɪ*\n\n` +
            `Command: \`${commandTarget}\`\n` +
            `Duration: *${durationTarget}*\n` +
            `Target: @${target.split("@")[0]}`,
        );
      }
      user.access.push({
        cmd: commandTarget,
        expired: expiredTime,
      });
  
      // console.log('[DEBUG AddAccess] Saving user with access:', JSON.stringify(user.access))
      db.setUser(target, user);
      // console.log('[DEBUG AddAccess] After save:', JSON.stringify(db.getUser(target)?.access))
  
      await m.reply(
        `✅ *ᴀᴋsᴇs ᴅɪʙᴇʀɪᴋᴀɴ*\n\n` +
          `┃ 🔑 ᴄᴍᴅ: \`${commandTarget}\`\n` +
          `┃ ⏱️ ᴅᴜʀᴀsɪ: *${durationTarget}*\n` +
          `┃ 👤 ᴛᴀʀɢᴇᴛ: @${target.split("@")[0]}\n`,
        { mentions: [target] },
      );
    }
    if (isDel) {
      if (!target) return m.reply(`❌ Tag user jo chahte hain delete kiya gaya aksesnya!`);
      const now = Date.now();
      const activeAccess = user.access.filter(
        (a) => a.expired === null || a.expired > now,
      );
      let specificCmd = m.args.find((a) => !a.includes("@") && !/^\d+$/.test(a));
      if (specificCmd) {
        specificCmd = specificCmd.toLowerCase();
        const idx = user.access.findIndex((a) => a.cmd === specificCmd);
        if (idx === -1)
          return m.reply(`❌ User nahi ke paas hai Access command \`${specificCmd}\``);
  
        user.access.splice(idx, 1);
        db.setUser(target, user);
        return m.reply(
          `✅ Access \`${specificCmd}\` kamyab dicabut se @${target.split("@")[0]}`,
        );
      }
  
      if (activeAccess.length === 0) {
        return m.reply(`⚠️ User ye nahi rakhta hai Access command kuch bhi.`);
      }
      const rows = activeAccess.map((acc) => {
        const exp = acc.expired ? ms(acc.expired - now) : "Permanent";
        return {
          title: `Delete karein: ${acc.cmd}`,
          description: `Remaining Duration: ${exp}`,
          id: `${m.prefix}delakses ${acc.cmd} ${target}`,
        };
      });
      const listMessage = {
        text: `🔓 *CABUT ACCESS*\n\nSelect karein Access command jo chahte hain delete kiya gaya se @${target.split("@")[0]}`,
        title: "Manage Access",
        buttonText: "Chunein COMMAND",
        sections: [
          {
            title: "Chalu hai Access List",
            rows: rows,
          },
        ],
      };
  
      return sock.sendMessage(m.chat, listMessage, { quoted: m });
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
