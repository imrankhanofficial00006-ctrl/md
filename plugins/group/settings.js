// cr: Abdul MD
// group/settings — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "settings",
    "setgc",
    "settingsgc"
  ],
  "category": "group",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature settings",
  "usage": ".settings <buka/tutup>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/group/settings", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/settings.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  let handler = async (m, { conn, args, usedPrefix, command }) => {
      let mode = (args[0] || '').toLowerCase();
      let isClose = {
          'open': 'not_announcement',
          'buka': 'not_announcement',
          'close': 'announcement',
          'tutup': 'announcement',
      }[mode];
  
      if (isClose === undefined) {
          return m.reply(
              `⚙️ *Settings Group*\n\n` +
              `📌 *Usage:*\n` +
              `➤ ${usedPrefix + command} kholein / open\n` +
              `➤ ${usedPrefix + command} band karein / close\n\n` +
              `👉 *Misaal:* ${usedPrefix + command} open karein`
          );
      }
  
      try {
          await conn.groupSettingUpdate(m.chat, isClose);
          const isOpen = isClose === 'not_announcement';
          const msg = isOpen 
              ? `🔓 *Group OPENED*\n\n✅ Kamyab open kar raha hai group. Abhi sab member sakta hai bhej raha paigham!`
              : `🔒 *Group CLOSED*\n\n✅ Kamyab close kar raha hai group. Abhi sirf admin jo sakta hai bhej raha paigham!`;
  
          await m.reply(msg);
      } catch (err) {
          console.error('GroupSettingUpdate Error:', err);
          m.reply(`❌ *Nakaam change settings group:* ${err.message || err}`);
      }
  };
  
  handler.help = ['settings <buka/tutup>', 'setgc <open/close>'];
  handler.tags = ['group'];
  handler.command = /^(settings|setgc|settingsgc|group)$/i;
  handler.group = true;
  handler.admin = true;
  handler.botAdmin = true;
  
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
