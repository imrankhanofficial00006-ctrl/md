// cr: Abdul MD
// main/order2 — ek file: metadata + code feature (gabungan se engine7/plugins/main/order2.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "sewa2",
  "command": [
    "sewa2",
    "premium2"
  ],
  "category": "info",
  "desc": "Varian Package Rent/premium se Abdul MD.",
  "usage": ".sewa2 <kode>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/main").split('\\').join('/')
module.exports = __hm.plugin("main/order2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/order2.js'
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const orders = {
  '3': { name: '3 Day Premium', price: 'Rp. 3.000' },
  '7': { name: '7 Day Premium', price: 'Rp. 10.000' },
  '30': { name: '30 Day Premium', price: 'Rp. 15.000' },
  '60': { name: '60 Day Premium', price: 'Rp. 30.000' },
  '90': { name: '90 Day Premium', price: 'Rp. 40.000' },
  '365': { name: '365 Day Premium', price: 'Rp. 115.000' },
  'G7': { name: '7 Day Join Group', price: 'Rp. 2.000' },
  'G30': { name: '30 Day Join Group', price: 'Rp. 5.000' },
  'G365': { name: '365 Day Join Group', price: 'Rp. 80.000' }
  }
  
  let handler = async (m, { sock, text }) => {
  if (!text) {
    return m.reply(
      `🌷 *PREMIUM & RENT BOT*\n\n` +
      `❏ 3 → 3 Day Premium — Rp. 3.000\n` +
      `❏ 7 → 7 Day Premium — Rp. 10.000\n` +
      `❏ 30 → 30 Day Premium — Rp. 15.000\n` +
      `❏ 60 → 60 Day Premium — Rp. 30.000\n` +
      `❏ 90 → 90 Day Premium — Rp. 40.000\n` +
      `❏ 365 → 365 Day Premium — Rp. 115.000\n\n` +
      `❏ G7 → 7 Day Join Group — Rp. 2.000\n` +
      `❏ G30 → 30 Day Join Group — Rp. 5.000\n` +
      `❏ G365 → 365 Day Join Group — Rp. 80.000\n\n` +
      `Method order: .sewa2 <kode>\n` +
      `Misaal: .sewa2 30`
    )
  }
  
  let code = text.trim().toUpperCase()
  
  if (!orders[code]) {
  return m.reply('🌷 Code Package nahi mila.\n\n❏ Type karein .sewa2 dekhne ke liye list Package.')
  }
  
  let paket = orders[code]
  
  let orderMsg = `🌷 Order Naya
 
 ❏ Naam : ${m.pushName}
 ❏ Package : ${paket.name}
  ❏ Qeemat : ${paket.price}
  ❏ Waqt : ${new Date().toLocaleString('id-ID')}
  
  ✨ 𝗠𝗘𝗚𝗔𝗠𝗜 𝗠𝗗 𝗠𝗨𝗟𝗧𝗜 𝗗𝗘𝗩𝗜𝗖𝗘`
  
  await m.reply(`🌷 Order Kamyab Banaya gaya
 
 ❏ Package : ${paket.name}
  ❏ Qeemat : ${paket.price}
 
 ❏ Order ho chuka bheja gaya Owner ko.
 ❏ Meherbani kar ke intezar karein confirm ya.
 
 ✨ Shukriya ho chuka memesan.`)
  
  let owner = (Array.isArray(global.owner)
  ? global.owner[0]
  : global.owner) || global.ownernumber
  
  owner = String(owner || '').replace(/[^0-9]/g, '')
  
  await sock.sendMessage(owner + '@s.whatsapp.net', {
  text: orderMsg
  })
  }
  const pluginConfig = {
    name: 'sewa2',
    alias: ['premium2'],
    category: 'info',
    description: 'Varian Package Rent/premium se Abdul MD.',
    usage: '.sewa2 <kode>',
    example: '.sewa2 <kode>',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
