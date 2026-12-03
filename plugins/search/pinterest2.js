// cr: Abdul MD
// talash/pinterest2 — ek file: metadata + code feature (gabungan se engine7/plugins/talash/pinterest2.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "pins2",
  "command": [
    "pins2",
    "pinsearch2",
    "pinterestsearch2"
  ],
  "category": "search",
  "desc": "search karein Image di Pinterest (Carousel/Swipe)",
  "usage": ".pins <query>",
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
module.exports = __hm.plugin("search/pinterest2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/pinterest2.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { pinterest } = require("btch-downloader");
  const { generateWAMessageFromContent, proto, prepareWAMessageMedia } = require("@whiskeysockets/baileys");
  const axios = __hmDef(require("axios"));
  const sharp = __hmDef(require("sharp"));
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  const pluginConfig = {
      name: 'pins2',
      alias: ['pinsearch2', 'pinterestsearch2'],
      category: 'search',
      description: 'Talash karein tasveer di Pinterest (Carousel/Swipe)',
      usage: '.pins <query>',
      example: '.pins Zhao Lusi',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock, config: botConfig }) {
      const query = m.text?.trim()
      if (!query) {
          return m.reply(
              `╭━━━〔 🔍 PINTEREST CAROUSEL 〕━━━⬣
  ┃
  ┃ ✨ *Talash karein tasveer ke sath swipe!*
  ┃
  ┃ 📝 *Misaal:*
  ┃ \`${m.prefix}pins Zhao Lusi\`
 ┃
 ┃ 💕 *Swipe karein left/right* ke liye dekhein sab
 ╰━━━━━━━━━━━━━━━━⬣`
          )
      }
  
      m.react('🔍')
  
      try {
          const data = await pinterest(query)
  
          const results = data?.result?.result?.result || data?.result || []
          if (!results || results.length === 0) {
              m.react('❌')
              return m.reply(`❌ Nahi mila nateeja ke liye: *${query}*`)
          }
  
          // Prepare carousel cards (sab nateeja, baghair limit)
          const carouselCards = []
          
          for (let i = 0; i < results.length; i++) {
              const item = results[i]
              const imageUrl = item.image_url ||
                  item.images?.orig?.url ||
                  item.images?.['736x']?.url ||
                  item.url ||
                  item.thumbnail
  
              if (!imageUrl) continue
  
              try {
                  // Download & resize image ke liye carousel
                  const imgResponse = await axios.get(imageUrl, {
                      responseType: 'arraybuffer',
                      timeout: 15000
                  })
                  
                  let imageBuffer = Buffer.from(imgResponse.data)
                  
                  // Resize ke 300x300 taake neat
                  imageBuffer = await sharp(imageBuffer)
                      .resize(300, 300, { fit: 'cover' })
                      .jpeg({ quality: 80 })
                      .toBuffer()
                  
                  const cardMedia = await prepareWAMessageMedia({
                      image: imageBuffer
                  }, { upload: sock.waUploadToServer })
                  
                  const title = item.title || 'Pinterest Image'
                  const author = item.uploader?.full_name || item.author || 'Unknown'
                  const followers = item.uploader?.follower_count || item.followers || '-'
                  
                  const cardBody = 
  `╭─〔 📌 PINTEREST ] 
  │ 📝 *Title:* ${title.substring(0, 40)}${title.length > 40 ? '...' : ''}
  │ 👤 *Author:* ${author}
  │ 📊 *Followers:* ${followers}
  │ 🖼️ *Tasveer ${i+1}/${results.length}*
 ╰──────────────
 
 💕 *Swipe karein ke liye tasveer agla / Next, Darling~*`
  
                  const cardMessage = {
                      header: proto.Message.InteractiveMessage.Header.fromObject({
                          title: `📌 ${query.toUpperCase()} - ${i+1}/${results.length}`,
                          hasMediaAttachment: true,
                          ...cardMedia
                      }),
                      body: proto.Message.InteractiveMessage.Body.fromObject({
                          text: cardBody
                      }),
                      footer: proto.Message.InteractiveMessage.Footer.create({
                          text: `✨ Abdul MD Pinterest • Swipe left/right ke liye dekhein sab ✨`
                      }),
                      nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({
                          buttons: [{
                              name: 'quick_reply',
                              buttonParamsJson: JSON.stringify({
                                  display_text: `💾 Save karein Tasveer ${i+1}`,
                                  id: `${m.prefix}saveimg ${imageUrl}`
                              })
                          }]
                      })
                  }
                  
                  carouselCards.push(cardMessage)
                  
              } catch (err) {
                  console.log(`[Pins] Tasveer ${i+1} error:`, err.message)
                  continue
              }
          }
          
          if (carouselCards.length === 0) {
              m.react('❌')
              return m.reply(`❌ Nakaam loading tasveer ke liye: *${query}*`)
          }
          
          const headerText = 
  `╭━━━〔 💗 Abdul MD PINTEREST CAROUSEL 💗 〕━━━⬣
  ┃
  ┃ 🔎 *Query:* ${query}
  ┃ 🖼️ *Total:* ${carouselCards.length} tasveer
 ┃
 ┃ ✨ *Swipe karein ke side (swipe left/right)* ✨
 ┃ 💕 Ke liye dekh raha hai sab tasveer, Darling~
 ┃
 ┃ 📌 *Tap Button* ke liye save kar raha hai tasveer
 ╰━━━━━━━━━━━━━━━━⬣`
  
          const msg = await generateWAMessageFromContent(m.chat, {
              viewOnceMessage: {
                  message: {
                      messageContextInfo: {
                          deviceListMetadata: {},
                          deviceListMetadataVersion: 2
                      },
                      interactiveMessage: proto.Message.InteractiveMessage.fromObject({
                          body: proto.Message.InteractiveMessage.Body.fromObject({
                              text: headerText
                          }),
                          footer: proto.Message.InteractiveMessage.Footer.fromObject({
                              text: `✨ Abdul MD Pinterest | “Enjoy karein gambarnya, Darling~” ✨`
                          }),
                          carouselMessage: proto.Message.InteractiveMessage.CarouselMessage.fromObject({
                              cards: carouselCards
                          })
                      })
                  }
              }
          }, {
              userJid: m.sender
          })
          
          await sock.relayMessage(m.chat, msg.message, {
              messageId: msg.key.id
          })
          
          m.react('💗')
  
      } catch (err) {
          console.error('[Pins] Error:', err.message)
          m.react('❌')
          m.reply(
  `╭━━━〔 ❌ Abdul MD ERROR ❌ 〕━━━⬣
  ┃
  ┃ *Error:* ${err.message}
  ┃
  ┃ Baad mein dobara koshish karein ya, Darling~
  ╰━━━━━━━━━━━━━━━━⬣`
          )
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
