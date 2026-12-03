// cr: Abdul MD
// talash/objectgeometrydash — ek file: metadata + code feature (gabungan se engine1/plugins/talash/objectgeometrydash.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "objectgeometrydash",
  "command": [
    "objectgeometrydash",
    "objgd",
    "objgdsearch",
    "searchobjgd"
  ],
  "category": "search",
  "desc": "search karein, list, & Download PNG object Geometry Dash se wiki Official (geometrydash.wiki.gg)",
  "usage": ".objgd <nama objek> | .objgd <nomor> | .objgd --list [Page]",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/objectgeometrydash", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/objectgeometrydash.js'
  const module = { exports: {} }; const exports = module.exports;
  const axios = require('axios')
  
  const pluginConfig = {
      name: 'objectgeometrydash',
      alias: ['objgd', 'objgdsearch', 'searchobjgd'],
      category: 'search',
      description: 'Talash karein, list, & Download PNG object Geometry Dash se wiki Official (geometrydash.wiki.gg)',
      usage: '.objgd <naam objek> | .objgd <number> | .objgd --list [Page]',
      example: '.objgd regular block 01',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }
  
  const RESULT_LIMIT = 8
  const LIST_PAGE_SIZE = 30
  const LIST_CACHE_TTL_MS = 10 * 60 * 1000 // 10 minute
  const CACHE_TTL_MS = 6 * 60 * 60 * 1000 // 6 ghanta
  const IMG_BASE = 'https://geometrydash.wiki.gg/images/'
  const HEADERS = {
      'User-Agent': 'AbdulMD-Bot/1.0',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
  }
  
  // Source list object: subkategori Official "Level object images" mein wiki.
  // Ye category jo dikurasi manual sama editor wiki (nahi hai tebakan/keyword),
  // toh automatic nahi nyampur sama icon/skin/item (jo ke paas hai category khud-khud).
  const OBJECT_CATEGORIES = [
      'Category:Animated_decor_images',
      'Category:Animated_hazard_images',
      'Category:Block_images',
      'Category:Ground_decor_images',
      'Category:Other_level_object_images',
      'Category:Outline_images',
      'Category:Pick-up_images',
      'Category:Pit_images',
      'Category:Platform_images',
      'Category:Portal_images',
      'Category:Pulsating_decor_images',
      'Category:Regular_decor_images',
      'Category:Rotating_decor_images',
      'Category:Saw-blade_images',
      'Category:Slope_images',
      'Category:Spike_images',
      'Category:Transporter_images',
      'Category:Trigger_images'
  ]
  
  // Cache index object { filename, category } mein Memory, taake nahi scrape repeat har baar maujood hai jo talash
  let objectIndexCache = {
      items: [],
      cachedAt: 0
  }
  let lastScrapeErrors = []
  
  // Cache list aakhri jo show kiya gaya per chat, taake sakta hai selected istemal karein number
  // Map<chatId, { items: [{filename, category}], offset: number, timestamp: number }>
  const lastListCache = new Map()
  
  /**
 * Scrape ek Page wiki (artikel YA Category), lein tamam Name file .png jo direferensikan.
 */
  async function scrapePageFilenames(pageTitle) {
      const url = `https://geometrydash.wiki.gg/wiki/${pageTitle}`
      const { data: html } = await axios.get(url, {
          headers: HEADERS,
          timeout: 15000
      })
  
      const found = new Set()
      // Cocok ke liye: /images/Foo.png , /images/thumb/Foo.png/123px-Foo.png , wagera
      const regex = /\/images\/(?:thumb\/)?([A-Za-z0-9_\-]+\.png)/gi
      let match
      while ((match = regex.exec(html)) !== null) {
          found.add(match[1])
      }
      return [...found]
  }
  
  function categoryLabel(categoryTitle) {
      return categoryTitle.replace(/^Category:/, '').replace(/_/g, ' ')
  }
  
  /**
 * Wake up / refresh index object se tamam Category Official mein OBJECT_CATEGORIES.
 * Nyimpen filename + Category asalnya (Category pehla jo mila, agar maujood hai mein se zyada ek).
 */
  async function refreshObjectIndex() {
      const map = new Map() // filename -> category label
      lastScrapeErrors = []
      for (const category of OBJECT_CATEGORIES) {
          try {
              const names = await scrapePageFilenames(category)
              for (const name of names) {
                  if (!map.has(name)) {
                      map.set(name, categoryLabel(category))
                  }
              }
          } catch (err) {
              const status = err.response?.status
              const msg = status ? `HTTP ${status}` : (err.code || err.message || String(err))
              lastScrapeErrors.push(`${category}: ${msg}`)
              console.error(`[objectgeometrydash] nakaam scrape ${category}:`, err.message || err)
          }
      }
      objectIndexCache = {
          items: [...map.entries()].map(([filename, category]) => ({ filename, category })),
          cachedAt: Date.now()
      }
      return objectIndexCache.items
  }
  
  async function getObjectIndex() {
      const isStale = Date.now() - objectIndexCache.cachedAt > CACHE_TTL_MS
      if (!objectIndexCache.items.length || isStale) {
          await refreshObjectIndex()
      }
      return objectIndexCache.items
  }
  
  /**
 * Broken "RegularBlock01.png" toh "regular block 01" taake sakta dicocokkan
 * ke sath query berbasis Word jaise "regular block 01".
 */
  function normalizeName(filename) {
      return filename
          .replace(/\.png$/i, '')
          .replace(/([a-z])([A-Z])/g, '$1 $2')
          .replace(/([A-Za-z])(\d)/g, '$1 $2')
          .replace(/(\d)([A-Za-z])/g, '$1 $2')
          .replace(/[_\-]+/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
          .toLowerCase()
  }
  
  function compact(str) {
      return str.replace(/\s+/g, '').toLowerCase()
  }
  
  /**
 * Search karein kandidat object jo cocok ke sath query se index local.
 * Returning array { filename, category, normalized, score } terurut se sab se cocok.
 */
  function findMatches(query, items) {
      const qTokens = normalizeName(query).split(' ').filter(Boolean)
      const qCompact = compact(query)
  
      const scored = []
      for (const item of items) {
          const normalized = normalizeName(item.filename)
          const nCompact = compact(normalized)
  
          let score = 0
          if (nCompact === qCompact) {
              score = 1000 // exact match (baghair spasi)
          } else if (nCompact.includes(qCompact)) {
              score = 500 // query hai substring exact se naam
          } else {
              const allTokensPresent = qTokens.every((t) => normalized.includes(t))
              if (allTokensPresent) {
                  score = 100 + qTokens.length
              }
          }
  
          if (score > 0) {
              scored.push({ filename: item.filename, category: item.category, normalized, score })
          }
      }
  
      scored.sort((a, b) => b.score - a.score)
      return scored
  }
  
  async function downloadBuffer(url) {
      const res = await axios.get(url, {
          headers: HEADERS,
          responseType: 'arraybuffer',
          timeout: 15000
      })
      return Buffer.from(res.data)
  }
  
  /**
 * Read karein chauda & ooncha se header PNG (chunk IHDR), baghair zaroorat library Image Extra.
 */
  function getPngDimensions(buffer) {
      if (!buffer || buffer.length < 24) return null
      if (buffer.readUInt32BE(0) !== 0x89504e47) return null // signature PNG
      return {
          width: buffer.readUInt32BE(16),
          height: buffer.readUInt32BE(20)
      }
  }
  
  function cacheList(chatId, items, offset = 0) {
      lastListCache.set(chatId, { items, offset, timestamp: Date.now() })
  }
  
  function getCachedList(chatId) {
      const cached = lastListCache.get(chatId)
      if (!cached) return null
      if (Date.now() - cached.timestamp > LIST_CACHE_TTL_MS) {
          lastListCache.delete(chatId)
          return null
      }
      return cached
  }
  
  function errorReply(m, error) {
      m.react('❌')
      return m.reply(
          `『 💥 *E R R O R* 』\n\n` +
          `> ${error.message || 'Unknown error'}\n\n` +
          `> 💔 Sorry ya~ Ai nakaam baar ye...\n` +
          `> Baad mein dobara koshish karein ya~ 🌸`
      )
  }
  
  function noIndexReply(m) {
      m.react('❌')
      const detail = lastScrapeErrors.length
          ? '\n\n```' + lastScrapeErrors.slice(0, 6).join('\n') + '```'
          : ''
      return m.reply(
          `『 💥 *E R R O R* 』\n\n` +
          `> Ai nakaam lein list object se wiki 😢\n` +
          `> Koshish karein dobara kuch waqt ya~${detail}`
      )
  }
  
  /**
 * Send karein Image + Document PNG object beserta caption info Complete.
 */
  async function sendObject(m, sock, item) {
      try {
          const imgUrl = `${IMG_BASE}${item.filename}`
          const buffer = await downloadBuffer(imgUrl)
          const dimensions = getPngDimensions(buffer)
          const sizeKb = (buffer.length / 1024).toFixed(1)
          const normalized = normalizeName(item.filename)
  
          m.react('✅')
  
          await sock.sendMessage(m.chat, {
              image: buffer,
              caption:
                  `『 🌟 *Abdul MD ᴀɪ* — ᴏʙᴊᴇᴋ ᴅɪᴛᴇᴍᴜᴋᴀɴ 🌟 』\n` +
                  `✦✦✦✦✦✦✦✦✦✦✦✦✦✦✦\n\n` +
                  `🖼️ *Naam:* ${normalized}\n` +
                  `📁 *Filename:* ${item.filename}\n` +
                  `🏷️ *Category:* ${item.category || '-'}\n` +
                  (dimensions ? `📐 *Dimensi:* ${dimensions.width}x${dimensions.height}px\n` : '') +
                  `💾 *Size file:* ${sizeKb} KB\n` +
                  `🔗 *Source:* ${imgUrl}\n\n` +
                  `> 💖 Ye objeknya~ file PNG- nyusul neeche! ✨`
          }, { quoted: m })
  
          await sock.sendMessage(m.chat, {
              document: buffer,
              mimetype: 'image/png',
              fileName: item.filename
          }, { quoted: m })
      } catch (error) {
          errorReply(m, error)
      }
  }
  
  async function handleListCase(m, page) {
      m.react('⭐')
      try {
          const items = await getObjectIndex()
          if (!items.length) return noIndexReply(m)
  
          const sorted = [...items].sort((a, b) => a.filename.localeCompare(b.filename))
          const totalPages = Math.max(1, Math.ceil(sorted.length / LIST_PAGE_SIZE))
          const clampedPage = Math.min(Math.max(1, page), totalPages)
          const start = (clampedPage - 1) * LIST_PAGE_SIZE
          const pageItems = sorted.slice(start, start + LIST_PAGE_SIZE)
  
          cacheList(m.chat, pageItems, start)
  
          const list = pageItems
              .map((it, i) => `│ ${start + i + 1}. ${it.filename}`)
              .join('\n')
  
          m.react('✅')
          return m.reply(
              `『 📋 *ᴅᴀꜰᴛᴀʀ ᴏʙᴊᴇᴋ ɢᴇᴏᴍᴇᴛʀʏ ᴅᴀsʜ* 📋 』\n` +
              `✦✦✦✦✦✦✦✦✦✦✦✦✦✦✦\n\n` +
              `📄 *Page:* ${clampedPage}/${totalPages}\n` +
              `📦 *Total object:* ${sorted.length}\n\n` +
              list + '\n\n' +
              `💡 *Tips:*\n` +
              `• Lein object seedha istemal karein number: \`${m.prefix}objgd ${start + 1}\`\n` +
              `• Dekhein Page doosra: \`${m.prefix}objgd --list ${clampedPage + 1}\`\n\n` +
              `✦✦✦✦✦✦✦✦✦✦✦✦✦✦✦\n` +
              `🌸 *Abdul MD* ✨`
          )
      } catch (error) {
          errorReply(m, error)
      }
  }
  
  async function handleNumberSelection(m, sock, number) {
      m.react('⭐')
      const cached = getCachedList(m.chat)
      if (!cached) {
          m.react('❌')
          return m.reply(
              `『 💔 *Abhi nahi Maujood hai List~* 』\n\n` +
              `> Abhi nahi maujood hai list object on chat mein ye ye~\n` +
              `> Koshish karein \`${m.prefix}objgd --list\` pehle ya banayein dekhein daftarnya~ 💕`
          )
      }
  
      const localIndex = number - 1 - cached.offset
      const item = cached.items[localIndex]
  
      if (!item) {
          m.react('❌')
          return m.reply(
              `『 💔 *Number Nahi Valid~* 』\n\n` +
              `> Number \`${number}\` nahi maujood hai mein list jo dobara on~\n` +
              `> Koshish karein \`${m.prefix}objgd --list\` dobara banayein dekhein number jo valid~ 💕`
          )
      }
  
      return sendObject(m, sock, item)
  }
  
  async function handleSearch(m, sock, query) {
      m.react('⭐')
      try {
          const items = await getObjectIndex()
          if (!items.length) return noIndexReply(m)
  
          const matches = findMatches(query, items)
  
          if (!matches.length) {
              m.react('❌')
              return m.reply(
                  `『 💔 *Nahi Mila~* 』\n\n` +
                  `> Object ke sath Word key \`${query}\` nahi mila ye~\n` +
                  `> Koshish karein Word key doosra, ya check karein \`${m.prefix}objgd --list\` ya~ 💕`
              )
          }
  
          const top = matches[0]
          const isConfident = top.score >= 500 || matches.length === 1
  
          if (isConfident) {
              return sendObject(m, sock, top)
          }
  
          // Kuch kandidat milta julta Score- -> dikhayein list, request karein refine (sakta hai istemal karein number)
          const pageItems = matches.slice(0, RESULT_LIMIT)
          cacheList(m.chat, pageItems, 0)
  
          const list = pageItems
              .map((r, i) => `│ ${i + 1}. ${r.filename}`)
              .join('\n')
  
          m.react('✅')
          return m.reply(
              `『 🌟 *Abdul MD ᴀɪ* — ʜᴀsɪʟ ᴘᴇɴᴄᴀʀɪᴀɴ 🌟 』\n` +
              `✦✦✦✦✦✦✦✦✦✦✦✦✦✦✦\n\n` +
              `🔍 *Word key:* ${query}\n` +
              `📋 *Maujood hai kuch object jo milta julta:*\n\n` +
              list + '\n\n' +
              `💡 *Tips:* Chunein istemal karein number, misaal: \`${m.prefix}objgd 1\`\n` +
              `ya dobara type karein istemal karein naam jo zyada spesifik~\n\n` +
              `✦✦✦✦✦✦✦✦✦✦✦✦✦✦✦\n` +
              `🌸 *Abdul MD* ✨`
          )
      } catch (error) {
          errorReply(m, error)
      }
  }
  
  async function handler(m, { sock }) {
      const rawArgs = m.args.join(' ').trim()
  
      if (!rawArgs) {
          return m.reply(
              `『 🔍 *ᴄᴀʀɪ ᴏʙᴊᴇᴋ ɢᴇᴏᴍᴇᴛʀʏ ᴅᴀsʜ* 🔍 』\n` +
              `✦✦✦✦✦✦✦✦✦✦✦✦✦✦✦\n\n` +
              `✨ *Istemal ka tareeqa:*\n` +
              `\`${m.prefix}objgd <naam objek>\`\n` +
              `\`${m.prefix}objgd <number>\` (se list aakhri)\n` +
              `\`${m.prefix}objgd --list [Page]\`\n\n` +
              `💫 *Misaal:*\n` +
              `\`${m.prefix}objgd regular block 01\`\n` +
              `\`${m.prefix}objgd --list 2\`\n\n` +
              `✦✦✦✦✦✦✦✦✦✦✦✦✦✦✦\n` +
              `> 💖 Ai help karein cariin object GD-~ 🌸`
          )
      }
  
      // Case --list [Page]
      if (/^--list\b/i.test(rawArgs)) {
          const rest = rawArgs.replace(/^--list\s*/i, '').trim()
          const page = parseInt(rest, 10) || 1
          return handleListCase(m, page)
      }
  
      // Chunein se list aakhri istemal karein number
      if (/^\d+$/.test(rawArgs)) {
          return handleNumberSelection(m, sock, parseInt(rawArgs, 10))
      }
  
      // Talash normal by naam
      return handleSearch(m, sock, rawArgs)
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
