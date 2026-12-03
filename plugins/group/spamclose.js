// cr: Abdul MD
// group/spamclose — ek file: metadata + code feature (gabungan se engine4/plugins/group/spamclose.js)
const __hm = require("../../lib/adapter/e4.js")
const __meta = {
  "name": "spamclose",
  "command": [
    "spamclose",
    "spam-close"
  ],
  "category": "group",
  "desc": "automatic close kar raha hai Group waqt member bhejein 5 Message beruntun",
  "usage": ".spamclose on/off",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/spamclose", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/spamclose.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'spamclose',
      alias: ['spam-close'],
      category: 'group',
      description: 'Automatic close kar raha hai group waqt member bhej raha 5 paigham beruntun',
      usage: '.spamclose on/off',
      example: '.spamclose on',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true,
      isAdmin: true,
      isBotAdmin: true
  };
  
  async function handler(m, { db }) {
      const mode = String(m.args?.[0] || '').toLowerCase();
      const group = db.getGroup(m.chat) || {};
  
      if (!['on', 'off'].includes(mode)) {
          const current = group.spamclose?.enabled === true;
          return m.reply(
              `╭─〔 🛡️ *SPAMCLOSE* 〕\n` +
              `│ Status : *${current ? 'ON 🟢' : 'OFF 🔴'}*\n` +
              `│ Trigger: *5 paigham beruntun*\n` +
              `│ Sticker : *shamil hon Detected*\n` +
              `╰─╮\n` +
              `   ↳ Istemal karein: *.spamclose on/off*`
          );
      }
  
      const enabled = mode === 'on';
      db.setGroup(m.chat, {
          spamclose: {
              ...(group.spamclose || {}),
              enabled,
          },
      });
  
      return m.reply(
          enabled
              ? `╭─〔 🛡️ *SPAMCLOSE On* 〕\n│ ✅ Mode: *ON*\n│ 🔢 Trigger: *5 paigham beruntun*\n│ 🧩 Sticker: *shamil hon calculated*\n│ 🔒 Group hoga closed automatic\n╰─╯`
              : `╭─〔 🛡️ *SPAMCLOSE Off* 〕\n│ 🔴 Mode: *OFF*\n│ Bot nahi hoga close kar raha hai group kyunke spam.\n╰─╯`
      );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
