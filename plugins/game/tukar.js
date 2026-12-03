// cr: Abdul MD
// game/exchange karein — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": ["tukar", "tukarkoin", "buycoin"],
  "category": "game",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature exchange karein",
  "usage": ".tukar <jumlah/all>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/game/tukar", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/tukar.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      const sender = m._normSender || m.sender;
      let user = global.db?.data?.users?.[sender] || global.db?.data?.users?.[m.sender];
      if (!user) return m.reply("❌ Aap abhi nahi Registered database mein.");
  
      // Kurs: 50 Coins = 1 Limit
      const RATE = 50;
      let coin = user.coin !== undefined ? user.coin : (user.exp || 0);
  
      if (!text) {
          let txt = `🪙 *PENUKARAN COINS KE LIMIT* ⚡\n\n` +
                    `Aap sakta hai menukarkan Coins nateeja Game khelein / Activity group ban gaya *Limit* izafi!\n\n` +
                    `📊 *Kurs Penukaran:* ${RATE} Coins = 1 Limit\n` +
                    `💰 *Coins Aap:* ${coin.toLocaleString('id-ID')} Koin\n` +
                    `⚡ *Remaining limit Aap:* ${user.limit || 0}\n\n` +
                    `📌 *Method Exchange karein:*\n` +
                    `• *${usedPrefix + command} <jumlah_limit>*\n` +
                    `• *${usedPrefix + command} all* _(Exchange karein sab Coins jo sirf)_\n\n` +
                    `💡 *Misaal:*\n` +
                    `• *${usedPrefix + command} 5* _(Zaroorat hai ${5 * RATE} Koin)_\n` +
                    `• *${usedPrefix + command} 10* _(Zaroorat hai ${10 * RATE} Koin)_`;
  
          return m.reply(txt.trim());
      }
  
      let count = 0;
      if (text.trim().toLowerCase() === 'all' || text.trim().toLowerCase() === 'semua') {
          count = Math.floor(coin / RATE);
          if (count < 1) {
              return m.reply(`❌ Coins aap nahi sirf ke liye exchanged Min 1 Limit (Zaroorat hai Min ${RATE} Coins). Coins aap waqt ye: ${coin}`);
          }
      } else {
          count = parseInt(text.trim().replace(/[^0-9]/g, ''));
          if (!count || isNaN(count) || count < 1) {
              return m.reply(`⚠️ Daalein Amount limit jo chahte hain exchanged!\nMisaal: *${usedPrefix + command} 5*`);
          }
      }
  
      let cost = count * RATE;
      if (coin < cost) {
          return m.reply(`❌ Coins nahi sirf!\nKe liye exchanging *${count} Limit*, aap needs *${cost.toLocaleString('id-ID')} Coins*.\nCoins aap waqt ye sirf: *${coin.toLocaleString('id-ID')} Koin*.`);
      }
  
      // Cut Coins & add karein limit
      if (user.coin !== undefined) user.coin = Math.max(0, user.coin - cost);
      if (user.exp !== undefined) user.exp = Math.max(0, user.exp - cost);
      user.limit = (user.limit || 0) + count;
  
      let successTxt = `🎉 *PENUKARAN COINS Kamyab!* ⚡\n\n` +
                       `🪙 *Coins Used:* -${cost.toLocaleString('id-ID')} Koin\n` +
                       `⚡ *Limit Mila:* +${count} Limit\n` +
                       `📊 *Remaining Coins Aap:* ${(user.coin !== undefined ? user.coin : (user.exp || 0)).toLocaleString('id-ID')} Koin\n` +
                       `⚡ *Total Limit Aap:* ${user.limit} Limit\n\n` +
                       `_Kumpulkan Coins zyada bohot se playing game (.asahotak, .tebakgambar, .family100, wagera)!_`;
  
      await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } }).catch(() => {});
      return m.reply(successTxt.trim());
  };
  
  handler.help = ['tukar <jumlah/all>', 'buycoin <jumlah/all>', 'redeem <jumlah/all>'];
  handler.tags = ['game', 'store'];
  handler.command = /^(tukar|tukarkoin|buycoin|redeem)$/i;
  handler.limit = 0;
  
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
