// cr: Abdul MD
// ai/ai-text2vid — ek file: metadata + code feature (gabungan se engine2/plugins/ai/ai-text2vid.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "aivid",
    "img2vid",
    "txt2vid"
  ],
  "category": "premium",
  "premium": true,
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature aivid (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/ai-text2vid", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ai-text2vid.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const { AIArtClient, VIDEO_ENGINES } = require("../../lib/ext/lib/aiart.js");
  const uploadImage = __hmDef(require("../../lib/ext/lib/uploadImage.js"));
  
  const client = new AIArtClient()
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
  text = text || ''
  usedPrefix = usedPrefix || m.prefix || '.'
  command = command || m.command || 'aivid'
    try {
  
      let imageUrl = ''
  
      if (m.quoted) {
  
        const mime =
          (m.quoted.msg || m.quoted).mimetype || ''
  
        if (/image/i.test(mime)) {
  
          const media = await m.quoted.download()
  
          imageUrl = await (typeof uploadImage === 'function' ? uploadImage : uploadImage.default)(media)
  
        }
  
      }
  
      if (!text && !imageUrl) {
        return m.reply(
  `🎬 *AI Video Generator*
  
  Text → Video
  
  ${usedPrefix + command} beautiful waterfall
  
  Reply Tasveer
  
  ${usedPrefix + command} make it move
 
 Engine
 
 --engine=wan
 --engine=hunyuan
 --engine=ltx2
 
 Duration
 
 --duration=5
 --duration=10
 --duration=20`
        )
      }
  
      await m.react('🎬')
  
      let engine = 'wan'
      let duration = 5
  
      const args = text.split(/\s+/)
      const prompt = []
  
      for (const arg of args) {
  
        if (arg.startsWith('--engine=')) {
          engine = arg.slice(9)
          continue
        }
  
        if (arg.startsWith('--duration=')) {
          duration = Number(arg.slice(11)) || 5
          continue
        }
  
        prompt.push(arg)
  
      }
  
      const engineInfo =
        VIDEO_ENGINES[engine] ||
        VIDEO_ENGINES.wan
  
      const msg = await conn.reply(
        m.chat,
  `🎬 *AI Video Generator*
  
  📝 ${prompt.join(' ') || '-'}
  
  ⚙️ ${engineInfo.name}
  
  ⏳ Progress : 0%`,
        m
      )
  
      let last = -1
  
      const result =
        await client.generateVideo(
          prompt.join(' '),
          {
            engine,
            duration,
            imageUrl
          },
          async (_, progress) => {
  
            if (progress === last)
              return
  
            last = progress
  
            try {
  
              await conn.sendMessage(
                m.chat,
                {
                  text:
  `🎬 AI Video
  
  ⚙️ ${engineInfo.name}
  
  📊 ${progress}%`,
                  edit: msg.key
                }
              )
  
            } catch {}
  
          }
        )
  
      const video =
        result.video_url ||
        result.url ||
        result.output ||
        result.result?.video_url ||
        result.result?.url
  
      if (!video)
        throw new Error(
          'Video nahi mila.'
        )
  
      await conn.sendFile(
        m.chat,
        video,
        'ai-video.mp4',
  `✅ *Video Kamyab Banaya gaya*
  
  📝 Prompt :
  ${prompt.join(' ') || '-'}
  
  🎬 Engine :
  ${engineInfo.name}
 
 ⏱️ Duration :
 ${duration} second`,
        m,
        false,
        {
          mimetype: 'video/mp4'
        }
      )
  
      await m.react('✅')
  
    } catch (e) {
  
      console.error(e)
  
      await m.react('❌')
  
      m.reply(
  `Koi error aa gaya hai.
  
  ${e.message}`
      )
  
    }
  
  }
  
  handler.help = [
    'aivid <prompt>',
    'aivid (reply image)'
  ]
  
  handler.tags = ['ai']
  
  handler.command = /^(aivid|txt2vid|img2vid)$/i
  
  handler.limit = 8
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
