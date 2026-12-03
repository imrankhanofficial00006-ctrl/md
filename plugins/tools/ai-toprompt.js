// cr: Abdul MD
// ai/ai-toprompt — ek file: metadata + code feature (gabungan se engine2/plugins/ai/ai-toprompt.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": ["imageprompt", "toprompt"],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature imageprompt (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/ai-toprompt", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ai-toprompt.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const sharp = __hmDef(require("sharp"));
  
  const headers = {
    origin: 'https://imageprompt.org',
    referer: 'https://imageprompt.org/image-to-prompt',
    accept: '*/*',
    'user-agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36'
  }
  
  async function toPrompt(buffer) {
    const image = await sharp(buffer)
      .resize({
        width: 1024,
        withoutEnlargement: true
      })
      .webp({
        quality: 85
      })
      .toBuffer()
  
    const { cache } = await fetch('https://s.imageprompt.org/api/send', {
      method: 'POST',
      headers: {
        ...headers,
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        type: 'event',
        payload: {
          website: 'fddb9311-c53c-40fc-85ff-5f0c43971d90',
          screen: '1280x800',
          language: 'en-US',
          title: 'Free Image to Prompt Generator | ImagePrompt.org',
          hostname: 'imageprompt.org',
          url: 'https://imageprompt.org/image-to-prompt',
          referrer: '',
          name: 'image_to_prompt',
          data: {
            props: {
              image_model: 0,
              prompt_language: 'en'
            }
          }
        }
      })
    }).then(res => res.json())
  
    return await fetch('https://imageprompt.org/api/ai/prompts/image', {
      method: 'POST',
      headers: {
        ...headers,
        'content-type': 'application/json',
        'x-umami-cache': cache
      },
      body: JSON.stringify({
        base64Url: `data:image/webp;base64,${image.toString('base64')}`
      })
    }).then(res => res.json())
  }
  
  const handler = async (m, { conn, text }) => {
    try {
      let buffer
  
      if (m.quoted && /image/.test(m.quoted.mimetype || '')) {
        buffer = await m.quoted.download()
      } else if (m.msg?.mimetype?.startsWith('image/')) {
        buffer = await m.download()
      } else if (text) {
        const res = await fetch(text)
        if (!res.ok) throw 'URL Image valid nahi hai.'
        buffer = Buffer.from(await res.arrayBuffer())
      } else {
        throw `Reply tasveer ya bhejein URL tasveer.
  
  Misaal:
  .imageprompt
  .imageprompt https://misaal.com/image.jpg`
      }
  
      await m.reply('⏳ Ho raha menganalisis tasveer...')
  
      const result = await toPrompt(buffer)
  
      if (!result?.prompt)
        throw result?.message || 'Prompt nahi mila.'
  
      const caption = `
  ╭━━━〔 🖼️ Image Prompt 〕━━⬣
  
  ${result.prompt}
  
  ╰━━━━━━━━━━━━━━━━⬣
  `.trim()
  
      await conn.reply(m.chat, caption, m)
    } catch (e) {
      console.error(e)
      m.reply(`❌ Error:\n${e.message || e}`)
    }
  }
  
  handler.help = ['imageprompt']
  handler.tags = ['ai']
  handler.command = ['imageprompt', 'toprompt']
  handler.limit = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
