// cr: Abdul MD
// owner/sharetoch — ek file: metadata + code feature (gabungan se engine7/plugins/owner/sharetoch.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "sharetoch",
  "command": [
    "sharetoch",
    "sharetosaluran"
  ],
  "category": "owner",
  "desc": "Share ke channel baghair watermark",
  "usage": ".sharetoch (reply Message)",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/sharetoch", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/sharetoch.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { HAIMIYA_CORE_CONFIG } = require("../../lib/ext/config.e7.js");
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const pluginConfig = {
      name: "sharetoch",
      alias: ["sharetosaluran"],
      category: "owner",
      description: "Share ke channel baghair watermark",
      usage: ".sharetoch (reply paigham)",
      example: ".sharetoch",
      isOwner: true,
      cooldown: 3,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const quoted = m.quoted
      if (!quoted) return m.reply("Paigham ko reply karein jo chahte hain bheja gaya.")
  
      const CHANNEL_ID = HAIMIYA_CORE_CONFIG.saluran?.id
      if (!CHANNEL_ID) {
          return m.reply("❌ ID Channel nahi mila mein config!\n\n> Check karein part `Channel.id` mein config.js")
      }
  
      m.react("⏳")
  
      try {
          let msg = quoted.message
  
          if (msg?.ephemeralMessage) msg = msg.ephemeralMessage.message
          if (msg?.viewOnceMessage) msg = msg.viewOnceMessage.message
          if (msg?.viewOnceMessageV2) msg = msg.viewOnceMessageV2.message
  
          const type = Object.keys(msg)[0]
  
          if (type === "conversation" || type === "extendedTextMessage") {
              await sock.sendMessage(CHANNEL_ID, {
                  text: quoted.text || msg.conversation
              })
          } else {
              const buffer = await quoted.download()
              if (!buffer) return m.reply("❌ Nakaam lein media")
  
              let payload = {}
  
              switch (type) {
                  case "imageMessage":
                      payload = {
                          image: buffer,
                          caption: msg.imageMessage?.caption || ""
                      }
                      break
  
                  case "videoMessage":
                      payload = {
                          video: buffer,
                          caption: msg.videoMessage?.caption || ""
                      }
                      break
  
                  case "audioMessage":
                      payload = {
                          audio: buffer,
                          mimetype: "audio/mpeg",
                          ptt: msg.audioMessage?.ptt || false
                      }
                      break
  
                  case "stickerMessage":
                      payload = { sticker: buffer }
                      break
  
                  case "documentMessage":
                      payload = {
                          document: buffer,
                          mimetype: msg.documentMessage?.mimetype || "application/octet-stream",
                          fileName: msg.documentMessage?.fileName || "file"
                      }
                      break
  
                  default:
                      return m.reply("❌ Type nahi support")
              }
  
              await sock.sendMessage(CHANNEL_ID, payload)
          }
  
          m.react("✅")
  
      } catch (e) {
          console.log(e)
          m.react("❌")
          m.reply("Error: " + e.message)
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
