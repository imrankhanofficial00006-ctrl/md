// cr: Abdul MD
// maker/textlogo — ek file: metadata + code feature (gabungan se engine7/plugins/maker/textlogo.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "textlogo",
  "command": [
    "textlogo"
  ],
  "category": "maker",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/textlogo", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/textlogo.js'
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  let effects = [
    'snow3d','anonymhacker','aovwallpaper','avatarlolnew','beautifulflower',
    'birthdaycake','birthdayday','cartoongravity','codwarzone','cutegravity',
    'fpslogo','freefire','galaxybat','galaxystyle','galaxywallpaper','glittergold',
    'greenbush','greenneon','heartshaped','hologram3d','juventusshirt','lighttext',
    'logogaming','lolbanner','luxurygold','metallogo','mlwallpaper','multicolor3d',
    'noeltext','pubgmaskot','puppycute','realvintage','royaltext','silverplaybutton',
    'starsnight','textbyname','textcake','valorantbanner','watercolor','wetglass',
    'wooden3d','writegalaxy'
  ]
  
  const pluginConfig = {
    name: "textlogo",
    alias: [],
    category: "maker",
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
  
  async function handler(m, { sock, text, prefix, command }) {
      const conn = sock;
      const usedPrefix = prefix || m.prefix || ".";
    if (!text) {
      return m.reply(
  `🖼️ *TEXT LOGO MAKER*
  
  Misaal:
  ${usedPrefix + command} snow3d|Abdul MD
 
 📜 *List Effect:*
 ${effects.map(v => '• ' + v).join('\n')}`
      )
    }
  
    let [effect, txt] = text.split('|')
    if (!effect || !txt) {
      return m.reply(`Istemal karein format:\n${usedPrefix + command} efek|text`)
    }
  
    effect = effect.toLowerCase().trim()
    txt = txt.trim()
  
    if (!effects.includes(effect)) {
      return m.reply(
  `Effect nahi Available!
 
 ✨ *List Effect:*
 ${effects.map(v => '• ' + v).join('\n')}`
      )
    }
  
    await conn.sendMessage(m.chat, {
      react: { text: '🕒', key: m.key }
    })
  
    let url = `https://api.lolhuman.xyz/api/ephoto1/${effect}?apikey=${global.APIKeys['https://api.lolhuman.xyz']}&text=${encodeURIComponent(txt)}`
  
    await conn.sendFile(m.chat, url, 'textlogo.jpg', 'Done', m)
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
