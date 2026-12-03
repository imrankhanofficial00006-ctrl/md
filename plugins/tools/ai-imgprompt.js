// cr: Abdul MD
// ai/ai-imgprompt — ek file: metadata + code feature (gabungan se engine2/plugins/ai/ai-imgprompt.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "imgprompt"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature imgprompt (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/ai-imgprompt", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ai-imgprompt.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  // • Image to prompt 
  // • Type : Plugins ESM 
  
  // • Author : Abdul MD
  const axios = __hmDef(require("axios"));
  const FormData = __hmDef(require("form-data"));
  const fs = __hmDef(require("fs"));
  
  let handler = async (m, { conn }) => {
    let q = m.quoted?.mimetype ? m.quoted : m
    if (!q.mimetype?.includes("image")) return conn.reply(m.chat, "🍭 Send ya reply karein Image!", m)
  
    let img = await q.download?.()
    if (!img) return conn.reply(m.chat, "🍬 Failed lein Image", m)
  
    try {
      const form = new FormData()
      form.append("file", img, "img.jpg")
  
      const res = await axios.post("https://be.neuralframes.com/clip_interrogate/", form, {
        headers: {
          ...form.getHeaders(),
          "Authorization": "Bearer uvcKfXuj6Ygncs6tiSJ6VXLxoapJdjQ3EEsSIt45Zm+vsl8qcLAAOrnnGWYBccx4sbEaQtCr416jxvc/zJNAlcDjLYjfHfHzPpfJ00l05h0oy7twPKzZrO4xSB+YGrmCyb/zOduHh1l9ogFPg/3aeSsz+wZYL9nlXfXdvCqDIP9bLcQMHiUKB0UCGuew2oRt",
          "User-Agent": "Mozilla/5.0 (Linux; Android 10)",
          "Referer": "https://www.neuralframes.com/tools/image-to-prompt"
        }
      })
  
      conn.reply(m.chat, res.data?.caption || res.data?.prompt || "🍬 Maujood nahi hai prompt found", m)
    } catch (e) {
      conn.reply(m.chat, "❌ Yahh error: " + e.message, m)
    }
  }
  
  handler.help = ["imgprompt"]
  handler.tags = ["ai"]
  handler.command = /^imgprompt$/i
  handler.limit = true 
  handler.register = true 
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
