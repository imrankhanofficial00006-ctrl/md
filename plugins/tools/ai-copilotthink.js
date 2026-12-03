// cr: Abdul MD
// ai/ai-copilotthink — ek file: metadata + code feature (gabungan se engine2/plugins/ai/ai-copilotthink.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "copilotthink"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature copilotthink (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/ai-copilotthink", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ai-copilotthink.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
    await m.react('✨')
  
    if (!text) {
      return m.reply(`Istemal ki misaal:
  ${usedPrefix + command} Kaun President indonesia abhi?`)
    }
  
    try {
      const url = `${global.APIs.deline}/ai/copilot-think?text=${encodeURIComponent(text)}`
      const { data } = await axios.get(url)
  
      if (!data.status) throw 'AI error'
  
      m.reply(data.result.text.trim())
  
    } catch (e) {
      console.error(e)
      m.reply('Nakaam fetch kar raha hai jawab se AI.')
    }
  }
  
  handler.help = ['copilotthink <pertanyaan>']
  handler.tags = ['ai']
  handler.command = /^copilotthink$/i
  handler.limit = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
