// cr: Abdul MD
// group/delwarn — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "delwarn",
    "deletewarn"
  ],
  "category": "group",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature delwarn",
  "usage": ".delwarn <@user/nomor>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/group/delwarn", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/delwarn.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  let handler = async (m, { conn, args, participants, isAdmin, isBotAdmin, usedPrefix, command }) => {
      if (!isAdmin) return m.reply('❌ *Command ye sirf ke liye Admin group!*');
      if (!isBotAdmin) return m.reply('❌ *Bot zaroori hai ban gaya Admin group pehle!*');
  
      let target = m.mentionedJid?.[0] || m.quoted?.sender || null;
  
      if (!target && args[0]) {
          const pn = args[0].replace(/[^0-9]/g, "") + "@s.whatsapp.net";
          try {
              const lid = await conn.signalRepository?.lidMapping?.getLIDForPN?.(pn);
              if (lid) target = lid;
          } catch {
              const found = (participants || []).find(p => p.id?.includes(args[0].replace(/[^0-9]/g, "")));
              if (found) target = found.id;
          }
          if (!target && args[0].replace(/[^0-9]/g, "").length >= 5) {
              target = pn;
          }
      }
  
      if (!target) {
          return m.reply(
              `⚠️ *Usage DelWarn*\n\n` +
              `📌 *Format:*\n` +
              `➤ ${usedPrefix + command} @user\n` +
              `➤ ${usedPrefix + command} <number>\n` +
              `➤ Paigham ko reply karein user + ${usedPrefix + command}`
          );
      }
  
      if (target === conn.user.jid) return m.reply('❌ *Nahi sakta hai delete kar raha warn bot!*');
  
      if (!global.db.data.users) global.db.data.users = {};
      let users = global.db.data.users[target] || global.db.data.users[target.split('@')[0] + '@s.whatsapp.net'];
      if (!users || !users.warn || users.warn === 0) {
          return m.reply(`✅ *User @${target.split('@')[0]} nahi rakhta hai note warn.*`, null, { mentions: [target] });
      }
  
      let targetName = users.name || target.split('@')[0] || 'User';
      try {
          const name = await conn.getName(target);
          if (name) targetName = name;
      } catch {}
  
      const oldWarn = users.warn;
      users.warn = 0;
  
      const msg = 
  `╔══════════════════════════╗
  ║  ✅ *RESET Warning Kamyab*  ║
  ╚══════════════════════════╝
  
  ┌───❖ *DETAIL Member* ❖───
  │
  ├─👤 *Naam:* ${targetName}
  ├─📱 *User:* @${target.split('@')[0]}
 ├─⚠️ *Warn Pehle wala:* ${oldWarn}/3
  ├─✅ *Status Baru:* 0/3 (Bersih)
  │
  └─────────────────────────`;
  
      await conn.sendMessage(m.chat, { text: msg, mentions: [target] }, { quoted: m });
  };
  
  handler.help = ['delwarn <@user/nomor>'];
  handler.tags = ['group'];
  handler.command = /^(delwarn|deletewarn|resetwarn)$/i;
  handler.group = true;
  handler.admin = true;
  handler.botAdmin = true;
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
