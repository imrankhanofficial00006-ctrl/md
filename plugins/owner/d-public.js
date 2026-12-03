// cr: Abdul MD
// owner/public — ek file: metadata + code feature (gabungan se engine3/plugins/owner/public.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "public2",
  "command": [
    "public2",
    "publicmode"
  ],
  "category": "owner",
  "desc": "Enabling mode public (tamam user sakta Access)",
  "usage": ".public2",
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
module.exports = __hm.plugin("owner/public", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/public.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  /**
 * @file plugins/owner/public.js
 * @description Plugin enable karne ke liye mode public (tamam sakta Access)
 */
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
      name: 'public',
      alias: ['publicmode', 'open'],
      category: 'owner',
      description: 'Enabling mode public (sab user sakta hai Access)',
      usage: '.public',
      example: '.public',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  };
  
  /**
 * Handler ke liye command public
 */
  async function handler(m, { sock }) {
      try {
          const isRealOwner = validateOwner(m);
          if (!isRealOwner) {
              return await m.reply('🚫 *ᴀᴋsᴇs ᴅɪᴛᴏʟᴀᴋ*\n\n> Sirf owner jo sakta change mode bot!');
          }
          const currentMode = config.mode;
          if (currentMode === 'public') {
              return await m.reply('ℹ️ Bot ho chuka mein mode *public*');
          }
          config.mode = 'public';
          const db = getDatabase();
          db.setting('botMode', 'public');
          
          const responseText = `🌐 *ᴍᴏᴅᴇ ᴘᴜʙʟɪᴄ ᴀᴋᴛɪꜰ*\n\n` +
              `> Bot abhi merespon sab user!\n\n` +
              `_Gunakan .self ke liye close kar raha hai akses_`;
          await m.reply(responseText);
          console.log(`[Mode] Changed to PUBLIC by ${m.pushName} (${m.sender})`);
      } catch (error) {
          console.error('[Public Command Error]', error);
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
