// cr: Abdul MD
// game/bbsearch — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "bbsearch",
    "bsearch"
  ],
  "category": "game",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature bbsearch",
  "usage": ".bbsearch <query>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/samp/bbsearch", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/bbsearch.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const {
    generateWAMessageFromContent,
    prepareWAMessageMedia,
    proto
  } = require("@whiskeysockets/baileys");
  
  const CACHE_PATH = path.resolve("./src/cache.json")
  
  let handler = async (m, { conn, text }) => {
    if (!text) {
      return m.reply(
        "❌ Meherbani kar ke keyword likhein pencarian\n\nExample:\n.bbsearch dj"
      )
    }
  
    const query = text.trim().toLowerCase()
  
    let cache = {}
    try {
      cache = JSON.parse(fs.readFileSync(CACHE_PATH))
    } catch {
      return m.reply("❌ Cache boombox nahi mila.")
    }
  
    // kumpulin nateeja ki bunyad par title
    const results = []
    for (const [ytUrl, data] of Object.entries(cache)) {
      const title = (data.title || "").toLowerCase()
      if (title.includes(query)) {
        results.push({
          ytUrl,
          ...data
        })
      }
    }
  
    if (!results.length) {
      return m.reply("❌ Nahi mila nateeja ke sath Word key wo.")
    }
  
    const cards = []
  
    // lein Max 10 item VALID
    for (const item of results) {
      if (!item.thumbnail || !item.top4top) continue
  
      try {
        const media = await prepareWAMessageMedia(
          { image: { url: item.thumbnail } },
          { upload: conn.waUploadToServer }
        )
  
        cards.push({
          header: proto.Message.InteractiveMessage.Header.fromObject({
            hasMediaAttachment: true,
            ...media
          }),
          body: proto.Message.InteractiveMessage.Body.fromObject({
            text: `🎵 *${item.title}*`
          }),
          footer: proto.Message.InteractiveMessage.Footer.fromObject({
            text: `👤 ${item.by || "Unknown"}`
          }),
          nativeFlowMessage:
            proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({
              buttons: [
                {
                  name: "cta_copy",
                  buttonParamsJson: JSON.stringify({
                    display_text: "📋 Copy karein Link Top4Top",
                    id: "copy_top4top",
                    copy_code: item.top4top
                  })
                }
              ]
            })
        })
  
        if (cards.length >= 10) break
      } catch (e) {
        console.log("[BBSEARCH CARD ERROR]:", e.message)
        continue
      }
    }
  
    if (!cards.length) {
      return m.reply(
        "❌ Data mila, lekin nahi maujood hai item valid ke liye show kiya gaya."
      )
    }
  
    const msg = await generateWAMessageFromContent(
      m.chat,
      {
        viewOnceMessageV2Extension: {
          message: {
            messageContextInfo: {
              deviceListMetadata: {},
              deviceListMetadataVersion: 2
            },
            interactiveMessage:
              proto.Message.InteractiveMessage.fromObject({
                body: proto.Message.InteractiveMessage.Body.fromObject({
                  text: `📁 *Nateeja Talash Boombox*\n🔎 Word key: *${query}*\n📊 Mila ${results.length} Result`
                }),
                footer: proto.Message.InteractiveMessage.Footer.fromObject({
                  text: "🎶 Boombox Talash"
                }),
                carouselMessage:
                  proto.Message.InteractiveMessage.CarouselMessage.fromObject({
                    cards
                  })
              })
          }
        }
      },
      { quoted: m }
    )
  
    await conn.relayMessage(m.chat, msg.message, {
      messageId: msg.key.id
    })
  }
  
  handler.help = ["bbsearch <query>"]
  handler.tags = ["samp"]
  handler.command = /^(bbsearch|bsearch)$/i
  handler.limit = true
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
