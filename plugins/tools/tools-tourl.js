// cr: Abdul MD
// tools/tools-tourl — ek file: metadata + code feature (gabungan se engine2/plugins/tools/tools-tourl.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "tolink"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature tolink (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/tools-tourl", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tools-tourl.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  /*
   * TO URL - PONE.RS
   * Type    : Plugin ESM
   * Support : All Media
   * Creator : Abdul MD
   */
  
  const path = __hmDef(require("node:path"));
  const axios = __hmDef(require("axios"));
  const FormData = __hmDef(require("form-data"));
  
  const API = 'https://pone.rs/upload.php'
  
  function getExtFromMime(mime = '') {
    if (mime.includes('image/jpeg')) return '.jpg'
    if (mime.includes('image/png')) return '.png'
    if (mime.includes('image/webp')) return '.webp'
    if (mime.includes('image/gif')) return '.gif'
    if (mime.includes('video/mp4')) return '.mp4'
    if (mime.includes('video/webm')) return '.webm'
    if (mime.includes('audio/mpeg')) return '.mp3'
    if (mime.includes('audio/ogg')) return '.ogg'
    if (mime.includes('audio/mp4')) return '.m4a'
    if (mime.includes('application/pdf')) return '.pdf'
    if (mime.includes('application/zip')) return '.zip'
    return '.bin'
  }
  
  async function uploadPone(buffer, filename = 'file.bin') {
    const form = new FormData()
  
    form.append('files[]', buffer, {
      filename
    })
  
    try {
      const res = await axios.post(API, form, {
        headers: {
          ...form.getHeaders(),
          'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36',
          accept: '*/*',
          origin: 'https://pone.rs',
          referer: 'https://pone.rs/'
        },
        maxBodyLength: Infinity,
        maxContentLength: Infinity,
        validateStatus: () => true
      })
  
      const data = res.data
      const url = data?.files?.[0]?.url?.replaceAll('\\/', '/') || null
  
      return {
        status: Boolean(data?.success && url),
        code: res.status,
        result_url: url
      }
    } catch (err) {
      return {
        status: false,
        code: err.response?.status || 500,
        result_url: null,
        error: err.message
      }
    }
  }
  
  let handler = async (m, { usedPrefix, command }) => {
    const q = m.quoted || m
    const mime = q.mimetype || q.msg?.mimetype || ''
  
    if (!mime) {
      return m.reply(
        `🌸 *TO URL - PONE.RS*\n\n` +
        `Reply/bhejein media ke sath caption:\n` +
        `*${usedPrefix + command}*\n\n` +
        `Support: image, video, audio, sticker, document, pdf, zip, wagera.`
      )
    }
  
    await m.react?.('🕒')
  
    try {
      const buffer = await q.download()
  
      if (!buffer || !Buffer.isBuffer(buffer) || buffer.length < 1) {
        await m.react?.('❌')
        return m.reply('❌ Nakaam download media, buffer khali.')
      }
  
      let filename =
        q.fileName ||
        q.msg?.fileName ||
        `Abdul MD-${Date.now()}${getExtFromMime(mime)}`
  
      filename = path.basename(filename)
  
      const result = await uploadPone(buffer, filename)
  
      if (!result.status) {
        await m.react?.('❌')
        return m.reply(
          `❌ *Upload nakaam!*\n\n` +
          `Code: ${result.code || '-'}\n` +
          `Error: ${result.error || 'Nahi known'}`
        )
      }
  
      await m.react?.('✅')
  
      return m.reply(
        `乂 *TO URL - PONE.RS*\n\n` +
        `✅ *Status:* Kamyab\n` +
        `📦 *File:* ${filename}\n\n` +
        `🔗 *URL:*\n${result.result_url}`
      )
    } catch (e) {
      await m.react?.('❌')
      return m.reply(`❌ Error: ${e.message}`)
    }
  }
  
  handler.help = ['tourl']
  handler.tags = ['tools']
  handler.command = /^(tourl|tolink|upload)$/i
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
