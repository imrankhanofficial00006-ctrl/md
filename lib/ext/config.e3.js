// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmUrl = require('url').pathToFileURL(__filename).href;
const __hmExports = {};
// Object config gaya bot asal, dibentuk se config/settings Abdul MD. Key API filled settings.js mein -> global.apiKeys.
const fs = __hmDef(require("fs"));
const path = __hmDef(require("path"));
const { fileURLToPath } = require("url");
const { createRequire } = require("module");

const bot = require("../../config.js")
const here = path.dirname(fileURLToPath(__hmUrl))
const DEF = { cuki: 'cuki-x' }
const key = (k) => (global.apiKeys && global.apiKeys[k]) || DEF[k] || ''

const owners = require("../owners.js")
const haimiya = require("../adapter/owner.js")
const num = (j) => String(j || '').split('@')[0].split(':')[0].replace(/[^0-9]/g, '')

const config = {
  bot: { name: bot.botName, developer: bot.ownerName, number: bot.ownerNumber, version: '3.4' },
  owner: { name: bot.ownerName, number: [bot.ownerNumber] },
  mode: 'public',
  command: { prefix: '.' },
  energi: { enabled: true, default: 99999, premium: 99999999, owner: -1 },
  limits: { default: 99999, premium: 99999999 },
  registration: { enabled: false, rewards: { koin: 30000, energi: 300, exp: 300000 } },
  features: { antiCall: false, blockIfCall: false, autoTyping: true, autoRead: true, logMessage: true, dailyLimitReset: true, smartTriggers: false },
  welcome: { defaultEnabled: false },
  goodbye: { defaultEnabled: false },
  ui: { menuVariant: 1, allmenuVariant: 2, replyVariant: 1 },
  payment: {},
  donasi: {},
  store: { payment: [] },
  pterodactyl: { ownerPanels: [], sellers: [], ...(global.pterodactyl || {}) },
  digitalocean: { token: '', region: 'sgp1', ownerPanels: [], sellers: [], ...(global.digitalocean || {}) },
  alipshop: { baseUrl: '', apiKey: '', ...(global.alipshop || {}) },
  errorTemplate: '☢ Lagta hai command `{prefix}{command}` dobara maujood hai kendala\nMeherbani kar ke thori der baad dobara try karein, {pushName}\n\n_Jika Issue berlanjut, please Owner se rabta karein bot_',
  messages: {
    wait: '🕕 *Process...* Meherbani kar ke thora intezar karein ya.',
    success: '✅ *Success!* Aapki Request complete ho chuka hai.',
    error: '❌ *Error!* Maujood hai Issue par System, koshish karein dobara baad mein.',
    ownerOnly: '*Access Rejected!* Ye Feature sirf Owner ke liye hai bot.',
    premiumOnly: '💎 *Premium Only!* Ye Feature sirf member Premium.',
    groupOnly: '👥 *Group Only!* Ye Feature sirf use ho sakta hai andar Group.',
    privateOnly: '🔒 *Private Only!* Ye Feature sirf use ho sakta hai chat mein Private bot.',
    adminOnly: '🛡️ *Admin Only!* Aapko zaroori hai toh Group Admin ke liye use karein ye Feature.',
    botAdminOnly: '🤖 *Bot Nahi Admin!* Bot ko Group Admin banayein Group pehle taake sakta Work.',
    cooldown: '🕕 *Wait karein Pehle!* Aap abhi bhi mein cooldown. Wait karein %time% second dobara ya.',
    energiExceeded: '⚡ *Energy khatam ho gayi!* Energy Aap pehle hi habis.',
    limitDeducted: '🔋 Limit kau kam ho gaya sebanyak {amount}. Remaining limit: {Remaining}',
    banned: '🚫 *Aap Dibanned!* Aap nahi sakta use kar raha hai ye Bot.'
  },
  sticker: { packname: bot.stickerPack, author: bot.stickerAuthor },
  saluran: { id: bot.newsletter.jid, name: bot.newsletter.name, link: '' },
  APIkey: new Proxy({}, { get: (_t, k) => (typeof k === 'string' ? key(k) : undefined), has: () => true }),
  // ---- alias/part config jo istemal hota hai plugin nateeja port; nilainya read kiya gaya se settings.js (global.apiKeys / global.ghTokens)
  zeroApi: new Proxy({}, { get: (_t, k) => (typeof k === 'string' ? key(k) : undefined), has: () => true }),
  aquaApi: { get freeRestApiKey() { return key('aqua') } },
  get geminiApiKey() { return key('gemini') },
  jasaotp: { get apiKey() { return key('jasaotp') }, markup: 2000, timeout: 300 },
  github: { get token() { return global.ghTokens || '' }, get owner() { return global.userGh || '' }, repo: 'cdn1', branch: 'main', folder: 'uploads' },
  dev: { debugLog: false },
  vercel: { get token() { return key('vercel') || global.vercelToken || '' } },
  info: { website: bot.links && bot.links.wa ? 'https://' + bot.links.wa : '' },
  assets: { 'pp-kosong': './assets/pp-kosong.jpg', 'haimiya-kertas': './assets/haimiya-kertas.jpg', 'haimiya-font': './assets/haimiya-font.ttf' }
}
// ---- Function help karein ala config asli, use karta hai owner / premium / ban ka Abdul MD
config.isOwner = (n) => { try { return owners.isOwner(num(n) + '@s.whatsapp.net') || owners.isOwner(String(n)) } catch { return false } }
config.isPremium = (n) => { try { return config.isOwner(n) || haimiya.isPremium(num(n) + '@s.whatsapp.net') } catch { return false } }
config.isPartner = () => false
config.isBanned = (n) => { try { return !!require("../guard.js").isBanned(num(n) + '@s.whatsapp.net') } catch { return false } }
config.isSelf = () => false
config.getOwnerName = () => bot.ownerName
config.getConfig = () => config

// Map aset (naam baghair ekstensi -> path file) read kiya gaya se folder Abdul MD/assets
try {
  const top = path.join(here, '..', 'assets')
  const walk = (d, depth = 0) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name)
      if (e.isDirectory()) { if (depth < 4) walk(p, depth + 1) } else {
        const k = e.name.replace(/\.[^.]+$/, '')
        if (!config.assets[k]) config.assets[k] = './' + path.relative(path.join(here, '..'), p).split(path.sep).join('/')
      }
    }
  }
  walk(path.join(here, 'assets')); walk(top)
} catch {}

const __hmDefault = config

const isOwner = config.isOwner, isPremium = config.isPremium, isPartner = config.isPartner, isBanned = config.isBanned, isSelf = config.isSelf, getOwnerName = config.getOwnerName, getConfig = config.getConfig

Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => config });
Object.defineProperty(__hmExports, "isOwner", { enumerable: true, get: () => isOwner });
Object.defineProperty(__hmExports, "isPremium", { enumerable: true, get: () => isPremium });
Object.defineProperty(__hmExports, "isPartner", { enumerable: true, get: () => isPartner });
Object.defineProperty(__hmExports, "isBanned", { enumerable: true, get: () => isBanned });
Object.defineProperty(__hmExports, "isSelf", { enumerable: true, get: () => isSelf });
Object.defineProperty(__hmExports, "getOwnerName", { enumerable: true, get: () => getOwnerName });
Object.defineProperty(__hmExports, "getConfig", { enumerable: true, get: () => getConfig });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
