// cr: Abdul MD
// user/hastag — ek file: metadata + code feature (gabungan se engine7/plugins/user/hastag.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "hastag",
  "command": [
    "hastag",
    "sethastag",
    "formathastag"
  ],
  "category": "profil",
  "desc": "Show kar raha hai template hastag KGR ke sath Button copy automatic",
  "usage": ".hastag",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/user").split('\\').join('/')
module.exports = __hm.plugin("user/hastag", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/hastag.js'
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const pluginConfig = {
    name: 'hastag',
    alias: ['hastag', 'sethastag', 'formathastag'],
    category: 'profil',
    description: 'Show kar raha hai template hastag KGR ke sath Button copy automatic',
    usage: '.hastag',
    example: '.hastag',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true
  };
  
  async function handler(m, { sock, text }) {
    // Sirf Murni Hastag (Baghair Naam)
    const tagStyle1 = "#margakageri";
    const tagStyle2 = "#kagerifamily";
    const tagStyle3 = "#margakgr";
  
    // Merapikan text body / caption
    const caption = `Hai *${m.pushName || 'Kak'}*! ✌️\n` +
                    `Neeche diye gaye hai variasi format hastag Kageri (KGR).\n\n` +
                    `👇 _Klik Button neeche ke liye seedha copy kar raha hai hastag:_`;
  
    if (m.react) await m.react("⏳");
  
    try {
      // Bhej raha Interactive Paigham ke sath format proto Baileys
      await sock.relayMessage(
        m.chat,
        {
          viewOnceMessage: {
            message: {
              interactiveMessage: {
                header: {
                  title: "✨ *KAGERI HASTAG* ✨",
                  hasMediaAttachment: false
                },
                body: {
                  text: caption
                },
                footer: {
                  text: "© KGR Official Center"
                },
                nativeFlowMessage: {
                  buttons: [
                    {
                      name: 'cta_copy',
                      buttonParamsJson: JSON.stringify({
                        display_text: '📋 Copy #margakageri',
                        id: 'copy_tag_1',
                        copy_code: tagStyle1
                      })
                    },
                    {
                      name: 'cta_copy',
                      buttonParamsJson: JSON.stringify({
                        display_text: '📋 Copy #kagerifamily',
                        id: 'copy_tag_2',
                        copy_code: tagStyle2
                      })
                    },
                    {
                      name: 'cta_copy',
                      buttonParamsJson: JSON.stringify({
                        display_text: '📋 Copy #margakgr',
                        id: 'copy_tag_3',
                        copy_code: tagStyle3
                      })
                    }
                  ]
                }
              }
            }
          }
        },
        { quoted: m }
      );
  
      if (m.react) await m.react("✅");
  
    } catch (e) {
      console.error('[HASTAG ERROR]', e);
      if (m.react) await m.react("❌");
      return m.reply(`❌ *Nakaam show kar raha hai Button:* ${e.message}`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
