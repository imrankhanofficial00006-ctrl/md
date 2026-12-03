// cr: Abdul MD
// info/benefitpartner — ek file: metadata + code feature (gabungan se engine7/plugins/info/benefitpartner.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "benefitpartner",
  "command": [
    "benefitpartner",
    "partnerbenefits",
    "keuntunganpartner"
  ],
  "category": "info",
  "desc": "dekhein advantage ban gaya partner bot",
  "usage": ".benefitpartner",
  "owner": false,
  "group": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/info").split('\\').join('/')
module.exports = __hm.plugin("info/benefitpartner", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/benefitpartner.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const pluginConfig = {
      name: 'benefitpartner',
      alias: ['partnerbenefits', 'keuntunganpartner'],
      category: 'info',
      description: 'Dekhein advantage ban gaya partner bot',
      usage: '.benefitpartner',
      example: '.benefitpartner',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m) {
  
      const prefix = m.prefix || '.'
  
      let txt = `🤝 *BENEFIT PARTNER*\n\n`
      txt += `Advantage ban gaya partner ${config.bot?.name || 'Bot'}:\n\n`
  
      txt += `🔓 *Access Feature*\n`
      txt += `├ Sab feature premium Open\n`
      txt += `├ Taqat & Coins unlimited\n`
      txt += `├ Access command owner khaas\n`
      txt += `└ Prioritas support\n\n`
  
      txt += `📦 *Panel Pterodactyl*\n`
      txt += `├ Sakta hai create server khud\n`
      txt += `├ Access panel management\n`
      txt += `└ Sakta hai jualan panel (reseller)\n\n`
  
      txt += `💎 *Bonus*\n`
      txt += `├ +200.000 EXP waqt aktivasi\n`
      txt += `├ +20.000 Coins waqt aktivasi\n`
      txt += `├ Badge partner mein Profile\n`
      txt += `└ Access early feature\n\n`
  
      txt += `💰 *Method Toh Partner*\n`
      txt += `├ Owner se rabta karein: ${config.owner?.name || 'Owner'}\n`
      txt += `├ Duration: 30/60/90 din\n`
      txt += `└ Command: \`${prefix}addpartner\` (owner only)\n\n`
  
      txt += `📋 *Command Partner*\n`
      txt += `├ \`${prefix}cekpartner\` — Check karein status partner\n`
      txt += `├ \`${prefix}cekprem\` — Check karein status premium\n`
      txt += `├ \`${prefix}cekowner\` — Check karein role user\n`
      txt += `└ \`${prefix}listpartner\` — List partner\n\n`
  
      txt += `> _Hubungi owner ke liye info zyada lanjut_`
  
      await m.reply(txt)
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
