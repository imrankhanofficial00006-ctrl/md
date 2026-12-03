// cr: Abdul MD
// user/premiumshop — ek file: metadata + code feature (gabungan se engine3/plugins/user/premiumshop.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "premshop",
  "command": ["premshop", "premiumshop", "buypremium", "belipremium"],
  "category": "profil",
  "desc": "Buy karein premium use karta hai Coins",
  "usage": ".premshop | .buypremium monthly/lifetime",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/user").split('\\').join('/')
module.exports = __hm.plugin("user/premiumshop", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/premiumshop.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const pluginConfig = {
    name: 'premshop',
    alias: ['premiumshop', 'buypremium', 'belipremium', 'buyprem'],
    category: 'profil',
    description: 'Khareedein premium use karta hai Coins',
    usage: '.premshop | .buypremium monthly/lifetime',
    example: '.buypremium monthly',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 0,
    energi: 0,
    isEnabled: true,
  }
  
  const number = v => String(v || '').replace(/[^0-9]/g, '')
  const format = v => Number(v).toLocaleString('id-ID')
  
  function findPremium(db, id) {
    const list = Array.isArray(db.data.premium) ? db.data.premium : []
    return list.findIndex(entry => number(typeof entry === 'string' ? entry : (entry?.id || entry?.jid)) === id)
  }
  
  async function handler(m) {
    const db = getDatabase()
    const jid = m.sender
    const cleanId = number(jid)
    const user = db.getUser(jid) || db.setUser(jid)
  
    if (config.isOwner?.(jid) || user.koin === -1 || user.energi === -1) {
      return m.reply('👑 Owner rakhta hai Coins aur taqat unlimited. Premium nahi zaroorat hai bought.')
    }
  
    const arg = String(m.args?.[0] || '').toLowerCase()
    const monthly = config.premiumPlans?.monthly || { price: 500000, durationMs: 30 * 24 * 60 * 60 * 1000 }
    const lifetime = config.premiumPlans?.lifetime || { price: 10000000, durationMs: 0 }
  
    if (!['monthly', 'Month', '1bulan', 'lifetime', 'permanent', 'permanen', 'selamanya'].includes(arg)) {
      const index = findPremium(db, cleanId)
      const activeRecord = index >= 0 ? db.data.premium[index] : null
      const expiresAt = activeRecord && typeof activeRecord === 'object' ? Number(activeRecord.expired || 0) : 0
      const isActive = Boolean(activeRecord && (typeof activeRecord === 'string' || !expiresAt || expiresAt > Date.now()))
      const isLifetime = Boolean(activeRecord && (typeof activeRecord === 'string' || (typeof activeRecord === 'object' && !expiresAt)))
      const currentBalance = user.koin === -1 ? '∞' : format(user.koin || 0)
      return m.reply(
        `💎 *DENIA PREMIUM SHOP*\n\n` +
        `1. *Monthly — 30 din*\n` +
        `   Qeemat: *${format(monthly.price)} koin*\n` +
        `   Command: *.buypremium monthly*\n\n` +
        `2. *Lifetime — selamanya*\n` +
        `   Qeemat: *${format(lifetime.price)} koin*\n` +
        `   Command: *.buypremium lifetime*\n\n` +
        `Balance Coins: *${currentBalance}*\n` +
        `Status: *${isActive ? (isLifetime ? 'Premium Lifetime' : 'Premium Active') : (activeRecord ? 'Premium Expired' : 'Free')}*\n\n` +
        `_Premium Monthly valid hai 30 din. Lifetime nahi rakhta hai tareekh Expired._`
      )
    }
  
    const isLifetimePlan = ['lifetime', 'permanent', 'permanen', 'selamanya'].includes(arg)
    const plan = isLifetimePlan ? lifetime : monthly
    const premiumIndex = findPremium(db, cleanId)
    const existing = premiumIndex >= 0 ? db.data.premium[premiumIndex] : null
    const existingIsLifetime = existing != null && (typeof existing === 'string' || (typeof existing === 'object' && Number(existing.expired || 0) === 0));
    if (existingIsLifetime) {
      return m.reply('💎 Account aap ho chuka rakhta hai Premium Lifetime. Purchase izafi nahi required.')
    }
  
    const balance = Number(user.koin || 0)
    if (balance < plan.price) {
      return m.reply(`❌ Coins nahi sirf.\nPrice: *${format(plan.price)} Coins*\nBalance aap: *${format(balance)} Coins*\nKam: *${format(plan.price - balance)} koin*.`)
    }
  
    db.updateKoin(jid, -plan.price)
    const now = Date.now()
    let expired = 0
    if (!isLifetimePlan) {
      const oldExpired = existing && typeof existing === 'object' ? Number(existing.expired || 0) : 0
      const base = oldExpired > now ? oldExpired : now
      expired = base + Number(plan.durationMs || 30 * 24 * 60 * 60 * 1000)
    }
    const record = { id: cleanId, expired, name: user.regName || m.pushName || cleanId, addedAt: existing?.addedAt || now, plan: isLifetimePlan ? 'lifetime' : 'monthly' }
    if (premiumIndex >= 0) db.data.premium[premiumIndex] = record
    else db.data.premium.push(record)
    db.setUser(jid, { ...user, isPremium: true, energi: config.energi?.premium ?? 3000 })
    await db.save()
  
    return m.reply(
      `✅ *Purchase Premium kamyab!*\n\n` +
      `Plan: *${isLifetimePlan ? 'Lifetime / Selamanya' : 'Monthly / 30 Day'}*\n` +
      `Qeemat: *${format(plan.price)} koin*\n` +
      `Remaining Coins: *${format(db.getUser(jid)?.koin || 0)}*\n` +
      `Taqat abhi: *${format(db.getUser(jid)?.energi || 0)}*\n` +
      (isLifetimePlan ? `Period on: *Selamanya*` : `Period on tak: *${new Date(expired).toLocaleString('id-ID')}*`)
    )
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
