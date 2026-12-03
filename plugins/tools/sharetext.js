// cr: Abdul MD
// tools/sharetext — ek file: metadata + code feature (gabungan se engine7/plugins/tools/sharetext.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "shareteks",
  "command": [
    "shareteks",
    "bagiteks"
  ],
  "category": "tools",
  "desc": "Abdul MD Feature",
  "usage": "",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/sharetext", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/sharetext.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  /*
 • Feature By Abdul MD
 • Created : Abdul MD
 • Share Text *(Plugins)*
 • https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d
  */
  
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: "shareteks",
    alias: ["bagiteks"],
    category: "tools",
    description: "Abdul MD Feature",
    usage: "",
    example: "",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 1,
    isEnabled: true,
  };
  
  const handler = async (m, {
      conn,
      text
  }) => {
      if (!text) throw 'Dein Text jo chahte hain dishare ...';
  
      try {
          const link = await bikinLink(text);
          await conn.reply(m.chat, `Ye link text lu: ${link}`, m);
      } catch (e) {
          await conn.reply(m.chat, `Waduh error: ${e}`, m);
      }
  };
  
  
  const bikinLink = async (teks) => {
      const {
          data
      } = await axios.post('https://sharetext.io/api/text', {
          text: teks
      }, {
          headers: {
              'User-Agent': 'Mozilla/5.0',
              'Referer': 'https://sharetext.io/'
          }
      });
  
      if (!data) throw 'Failed banayein link';
      return `https://sharetext.io/${data}`;
  };
  
  // kyun simple bang? Ya emng gini simple webnya 😹
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
