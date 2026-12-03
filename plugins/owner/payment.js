// cr: Abdul MD
// owner/payment — ek file: metadata + code feature (gabungan se engine3/plugins/owner/payment.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "payment",
  "command": [
    "qris"
  ],
  "category": "owner",
  "desc": "Show kar raha hai info payment",
  "usage": ".payment",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/payment", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/payment.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const pluginConfig = {
    name: 'payment',
    alias: ['pay', 'qris'],
    category: 'owner',
    description: 'Show kar raha hai info payment',
    usage: '.payment',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true
  }
  
  function buildPaymentText(paymentCfg, customText, botName, ownerName) {
    const methods = (paymentCfg.methods || []).filter(m => m.number)
    const banks = (paymentCfg.banks || []).filter(b => b.number)
  
    if (customText) {
      return customText
        .replace(/\{botname\}/gi, botName)
        .replace(/\{owner\}/gi, ownerName)
        .replace(/\{methods\}/gi, methods.map(m => `• *${m.name}*: ${m.number} (${m.holder || m.name})`).join('\n'))
        .replace(/\{banks\}/gi, banks.map(b => `• *${b.name}*: ${b.number} (${b.holder || b.name})`).join('\n'))
        .replace(/\{qris\}/gi, paymentCfg.qrisUrl ? '✅ Available' : '❌ Abhi set nahi hua')
    }
  
    let text = `💳 *P A Y M E N T*\n`
    text += `━━━━━━━━━━━━━━━━━━\n\n`
  
    if (methods.length > 0) {
      text += `📱 *E-Wallet:*\n`
      for (const m of methods) {
        text += `├─ • *${m.name}*\n`
        text += `│  \`${m.number}\`\n`
        if (m.holder) text += `│  a/n: ${m.holder}\n`
      }
      text += `\n`
    }
  
    if (banks.length > 0) {
      text += `🏦 *Bank Transfer:*\n`
      for (const b of banks) {
        text += `├─ • *${b.name}*\n`
        text += `│  \`${b.number}\`\n`
        if (b.holder) text += `│  a/n: ${b.holder}\n`
      }
      text += `\n`
    }
  
    if (paymentCfg.qrisUrl) {
      text += `📸 *QRIS:* Available (dekhein tasveer)\n\n`
    }
  
    text += `━━━━━━━━━━━━━━━━━━\n`
    text += `> ${botName}`
  
    return text
  }
  
  async function handler(m, { sock }) {
    const db = getDatabase()
    const paymentCfg = config.payment || {}
    const customText = db.setting('customPaymentText') || paymentCfg.customText || ''
    const botName = config.bot?.name || 'Bot'
    const ownerName = config.owner?.name || 'Owner'
  
    const text = buildPaymentText(paymentCfg, customText, botName, ownerName)
  
    if (paymentCfg.qrisUrl) {
      try {
        await sock.sendMessage(m.chat, {
          image: { url: paymentCfg.qrisUrl },
          caption: text
        }, { quoted: m })
        return
      } catch {}
    }
  
    await sock.sendMessage(m.chat, { text }, { quoted: m })
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
