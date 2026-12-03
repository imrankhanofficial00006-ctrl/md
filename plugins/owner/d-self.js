// cr: Abdul MD
// owner/self — ek file: metadata + code feature (gabungan se engine3/plugins/owner/self.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "self2",
  "command": [
    "self2",
    "selfmode",
    "private-mode"
  ],
  "category": "owner",
  "desc": "Enabling mode self (sirf owner & bot jo sakta Access)",
  "usage": ".self2",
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
module.exports = __hm.plugin("owner/self", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/self.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  /**
 * @file plugins/owner/self.js
 * @description Plugin enable karne ke liye mode self (sirf owner & bot)
 */
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
      name: 'self',
      alias: ['selfmode', 'private-mode'],
      category: 'owner',
      description: 'Enabling mode self (sirf owner & bot jo sakta hai Access)',
      usage: '.self',
      example: '.self',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  };
  
  /**
 * Handler ke liye command self
 */
  async function handler(m, { sock }) {
      try {
          const isRealOwner = validateOwner(m);
          if (!isRealOwner) {
              return await m.reply('🚫 *ᴀᴋsᴇs ᴅɪᴛᴏʟᴀᴋ*\n\n> Sirf owner jo sakta change mode bot!');
          }
          const currentMode = config.mode;
          if (currentMode === 'self') {
              return await m.reply('ℹ️ Bot ho chuka mein mode *self*');
          }
          config.mode = 'self';
          const db = getDatabase();
          db.setting('botMode', 'self');
          
          const responseText = `🔒 *ᴍᴏᴅᴇ sᴇʟꜰ ᴀᴋᴛɪꜰ*\n\n` +
              `> Bot abhi sirf merespon:\n` +
              `> • Bot Owner\n` +
              `> • Bot khud (fromMe)\n\n` +
              `_Gunakan .public ke liye open kar raha hai akses_`;
          await m.reply(responseText);
          console.log(`[Mode] Changed to SELF by ${m.pushName} (${m.sender})`);
      } catch (error) {
          console.error('[Self Command Error]', error);
          await m.reply(te(m.prefix, m.command, m.pushName));
      }
  }
  
  /**
 * Validasi owner ke sath multiple checks
 */
  function validateOwner(m) {
      if (!m.isOwner) return false;
      if (m.fromMe) return true;
      const senderNumber = m.sender?.replace(/[^0-9]/g, '') || '';
      const ownerNumbers = config.owner?.number || [];
      
      const isInOwnerList = ownerNumbers.some(owner => {
          const cleanOwner = owner.replace(/[^0-9]/g, '');
          return senderNumber.includes(cleanOwner) || cleanOwner.includes(senderNumber);
      });
      if (!isInOwnerList) return false;
      if (!m.sender || !m.sender.includes('@')) return false;
      return true;
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
