// cr: Abdul MD
// stalker/wastalk — ek file: metadata + code feature (gabungan se engine3/plugins/stalker/wastalk.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "wastalk",
  "command": [
    "wastalk",
    "whatsappstalk",
    "stalkwa"
  ],
  "category": "stalker",
  "desc": "Stalk profile WhatsApp",
  "usage": ".wastalk <nomor/tag>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/stalker").split('\\').join('/')
module.exports = __hm.plugin("stalker/wastalk", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/wastalk.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const moment = __hmDef(require("moment-timezone"));
  const PhoneNum = __hmDef(require("awesome-phonenumber"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const pluginConfig = {
      name: 'wastalk',
      alias: ['whatsappstalk', 'stalkwa'],
      category: 'stalker',
      description: 'Stalk profile WhatsApp',
      usage: '.wastalk <number/tag>',
      example: '.wastalk 6281234567890',
      isGroup: false,
      isBotAdmin: false,
      isAdmin: false,
      cooldown: 5,
      energi: 2,
      isEnabled: true
  };
  
  let regionNames = new Intl.DisplayNames(['en'], {
      type: 'region'
  });
  
  async function handler(m, { sock }) {
      const text = m.text;
      let num = m.quoted?.sender || m.mentionedJid?.[0] || text;
      console.log(num)
      if (!num) {
          return m.reply(`Misaal: ${m.prefix}${m.command} @tag / 628xxx`);
      }
  
      num = num.replace(/\D/g, '') + '@s.whatsapp.net';
  
      try {
          const onWa = await sock.onWhatsApp(num);
          if (!onWa || !onWa[0]?.exists) {
              return m.reply('❌ User not exists on WhatsApp');
          }
  
          let img = 'https://telegra.ph/file/70e8de9b1879568954f09.jpg';
          try {
              img = await sock.profilePictureUrl(num, 'image');
          } catch (e) { globalThis.__haimiyaCatch?.(e);}
  
          let bio = {};
          try {
              bio = await sock.fetchStatus(num);
          } catch (e) { globalThis.__haimiyaCatch?.(e);}
  
          let name = 'Unknown';
          try {
              name = await sock.getName(num) || num.split('@')[0];
          } catch (e) { globalThis.__haimiyaCatch?.(e);}
  
          let business = null;
          try {
              business = await sock.getBusinessProfile(num);
          } catch (e) { globalThis.__haimiyaCatch?.(e);}
  
          let format, country;
          try {
              format = PhoneNum(`+${num.split('@')[0]}`);
              if (!format.isValid()) {
                  console.log('PhoneNum ghalat for:', num);
              }
              country = regionNames.of(format.getRegionCode('mobile'));
          } catch (e) { globalThis.__haimiyaCatch?.(e);
              format = null;
              country = 'Unknown';
          }
  
          const formattedNumber = format ? format.getNumber('international') : num.split('@')[0];
  
          let res = `\t\t\t\t*▾ WHATSAPP ▾*\n\n` +
                    `*° Country :* ${country ? country.toUpperCase() : '-'}\n` +
                    `*° Name :* ${name}\n` +
                    `*° Format Number :* ${formattedNumber}\n` +
                    `*° Url Api :* wa.me/${num.split('@')[0]}\n` +
                    `*° Mentions :* @${num.split('@')[0]}\n` +
                    `*° Status :* ${bio?.status || '-'}\n` +
                    `*° Date Status :* ${bio?.setAt ? moment(bio.setAt).tz('Asia/Jakarta').format('LLLL') : '-'}\n\n`;
  
          if (business) {
              res += `\t\t\t\t*▾ INFO BUSINESS ▾*\n\n` +
                     `*° BusinessId :* ${business.wid}\n` +
                     `*° Website :* ${business.website ? business.website : '-'}\n` +
                     `*° Email :* ${business.email ? business.email : '-'}\n` +
                     `*° Category :* ${business.category}\n` +
                     `*° Address :* ${business.address ? business.address : '-'}\n` +
                     `*° Timezone :* ${business.business_hours?.timezone ? business.business_hours.timezone : '-'}\n` +
                     `*° Description :* ${business.description ? business.description : '-'}`;
          } else {
              res += '*Standard WhatsApp Account*';
          }
  
          await sock.sendMessage(m.chat, {
              image: { url: img },
              caption: res,
              mentions: [num]
          }, { quoted: m });
  
      } catch (e) { globalThis.__haimiyaCatch?.(e);
          console.error('WaStalk Error:', e);
          m.reply('❌ Nakaam to stalk user.');
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
