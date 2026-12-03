// cr: Abdul MD
// clan/clancreate — ek file: metadata + code feature (gabungan se engine3/plugins/clan/clancreate.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "clancreate",
  "command": [
    "clancreate",
    "createclan",
    "guildcreate"
  ],
  "category": "rpg",
  "desc": "banayein clan naya",
  "usage": ".clancreate <nama>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/clan").split('\\').join('/')
module.exports = __hm.plugin("clan/clancreate", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/clancreate.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
      name: 'clancreate',
      alias: ['createclan', 'guildcreate'],
      category: 'rpg',
      description: 'Banayein clan naya',
      usage: '.clancreate <naam>',
      example: '.clancreate DragonSlayer',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true
  }
  
  const CLAN_CREATE_COST = 50000
  const MAX_CLAN_NAME = 20
  const CLAN_EMBLEMS = ['🐉', '🦅', '🐺', '🦁', '🔥', '⚡', '🌙', '☀️', '💎', '🗡️']
  
  function generateShortId(name, existingClans) {
      const clean = name.replace(/[^a-zA-Z]/g, '').toUpperCase()
      let id = clean.length >= 3 ? clean.slice(0, 3) : clean.padEnd(3, 'X')
      if (!existingClans[id]) return id
      id = clean.slice(0, 4) || id
      if (!existingClans[id]) return id
      for (let i = 1; i <= 99; i++) {
          const attempt = clean.slice(0, 3) + i
          if (!existingClans[attempt]) return attempt
      }
      return clean.slice(0, 2) + Math.random().toString(36).slice(2, 5).toUpperCase()
  }
  
  async function handler(m) {
      const db = getDatabase()
      const user = db.getUser(m.sender)
      const clanName = m.text?.trim()
  
      if (!clanName) {
          return m.reply(
              `⚔️ *CREATE CLAN*\n\n` +
              `Banayein clan aur collect karein member!\n\n` +
              `Fee: *Rp ${CLAN_CREATE_COST.toLocaleString('id-ID')}*\n` +
              `Max naam: *${MAX_CLAN_NAME} karakter*\n\n` +
              `Misaal: *.clancreate DragonSlayer*`
          )
      }
  
      if (clanName.length > MAX_CLAN_NAME) {
          return m.reply(`❌ Naam clan Max ${MAX_CLAN_NAME} Character`)
      }
  
      if (!/^[a-zA-Z0-9\s]+$/.test(clanName)) {
          return m.reply(`❌ Naam clan sirf ijazat Letter, number, aur spasi`)
      }
  
      if (!db.db.data.clans) db.db.data.clans = {}
  
      if (user.clanId) {
          return m.reply(`❌ Aap ho chuka ke paas hai clan\nExit pehle: *.clanleave*`)
      }
  
      const existingClan = Object.values(db.db.data.clans).find(c => c.name.toLowerCase() === clanName.toLowerCase())
      if (existingClan) {
          return m.reply(`❌ Naam *${clanName}* ho chuka istemal hota hai`)
      }
  
      if ((user.koin || 0) < CLAN_CREATE_COST) {
          return m.reply(
              `❌ Coins nahi sirf\n\n` +
              `Zaroorat hai: *Rp ${CLAN_CREATE_COST.toLocaleString('id-ID')}*\n` +
              `Ke paas hai: *Rp ${(user.koin || 0).toLocaleString('id-ID')}*`
          )
      }
  
      const emblem = CLAN_EMBLEMS[Math.floor(Math.random() * CLAN_EMBLEMS.length)]
      const clanId = generateShortId(clanName, db.db.data.clans)
      const clan = {
          id: clanId,
          name: clanName,
          emblem,
          leader: m.sender,
          members: [m.sender],
          exp: 0,
          level: 1,
          wins: 0,
          losses: 0,
          createdAt: new Date().toISOString(),
          description: 'Abhi nahi maujood hai tafseel',
          isOpen: true
      }
  
      db.db.data.clans[clanId] = clan
      db.updateKoin(m.sender, -CLAN_CREATE_COST)
      db.setUser(m.sender, { clanId })
      await db.save()
  
      await m.reply(
          `${emblem} *CLAN CREATED*\n\n` +
          `*${clanName}*\n` +
          `Leader: @${m.sender.split('@')[0]}\n` +
          `Status: Open · 1/50 members\n\n` +
          `_-Rp ${CLAN_CREATE_COST.toLocaleString('id-ID')}_\n\n` +
          `Invite dost: *.claninvite @user*\n` +
          `Ya share ID: *${clanId}*`,
          { mentions: [m.sender] }
      )
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
