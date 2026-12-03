// cr: Abdul MD
// ai/ai-text2img — ek file: metadata + code feature (gabungan se engine2/plugins/ai/ai-text2img.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "aiimg",
    "txt2img"
  ],
  "category": "premium",
  "premium": true,
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature aiimg (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/ai-text2img", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ai-text2img.js'
  const __hmExports = {};
  const { AIArtClient, IMAGE_MODELS, parseArgs, getModel } = require("../../lib/ext/lib/aiart.js");
  
  const client = new AIArtClient()
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
    try {
  
      if (!text) {
        return m.reply(
  `🎨 *AI Art Generator*
  
  Misaal:
  
  ${usedPrefix + command} anime girl
  
  Model:
  ${usedPrefix + command} cat --model=raemu_lighting
  
  Ratio:
  ${usedPrefix + command} cat --ratio=1:1
  
  Gabungan:
  ${usedPrefix + command} beautiful elf --model=flux2_klein --ratio=9:16
  
  List Model:
  
  ${IMAGE_MODELS.map(v => `• ${v.id}`).join('\n')}`
        )
      }
  
      await m.react('🎨')
  
      const opt = parseArgs(text)
  
      if (!opt.prompt)
        throw new Error('Prompt khali.')
  
      const model = getModel(opt.model)
  
      const progressMsg = await conn.reply(
        m.chat,
  `🎨 *AI Art Generator*
  
  📝 Prompt:
  ${opt.prompt}
  
  🤖 Model:
  ${model.name}
  
  📐 Ratio:
  ${opt.ratio}
  
  ⏳ Progress:
  0%`,
        m
      )
  
      let lastProgress = -1
  
      const result = await client.generateImage(
        opt.prompt,
        {
          model: model.id,
          ratio: opt.ratio,
          negativePrompt: opt.negativePrompt
        },
        async (_, progress) => {
  
          if (progress === lastProgress)
            return
  
          lastProgress = progress
  
          try {
  
            await conn.sendMessage(
              m.chat,
              {
                text:
  `🎨 *AI Art Generator*
  
  📝 ${opt.prompt}
  
  🤖 ${model.name}
  
  📐 ${opt.ratio}
  
  ⏳ ${progress}%`,
                edit: progressMsg.key
              }
            )
  
          } catch {}
  
        }
      )
  
      const images =
        result.images ||
        result.data ||
        result.result ||
        []
  
      if (!images.length)
        throw new Error(
          'Image URL nahi mila.'
        )
  
      for (const img of images) {
  
        const url =
          img.url ||
          img.image ||
          img.image_url ||
          img.output ||
          img
  
        await conn.sendFile(
          m.chat,
          url,
          'aiart.jpg',
  `✨ *Generate Kamyab*
  
  📝 Prompt:
  ${opt.prompt}
  
  🤖 Model:
  ${model.name}
  
  📐 Ratio:
  ${opt.ratio}`,
          m
        )
  
      }
  
      await m.react('✅')
  
    } catch (e) {
  
      console.error(e)
  
      await m.react('❌')
  
      m.reply(
  `❌ Error
  
  ${e.message}`
      )
  
    }
  
  }
  
  handler.help = ['aiimg <prompt>']
  handler.tags = ['ai']
  handler.command = /^(aiimg|txt2img)$/i
  
  handler.limit = 5
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
