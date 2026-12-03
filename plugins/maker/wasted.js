// cr: Abdul MD
// maker/wasted — ek file: metadata + code feature (gabungan se engine7/plugins/maker/wasted.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "wasted",
  "command": [
    "wasted",
    "gta",
    "gtawasted"
  ],
  "category": "maker",
  "desc": "Effect wasted GTA par Photo",
  "usage": ".wasted (reply Photo)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/wasted", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/wasted.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const FormData = __hmDef(require("form-data"));
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const pluginConfig = {
      name: 'wasted',
      alias: ['gta', 'gtawasted'],
      category: 'maker',
      description: 'Effect wasted GTA par Photo',
      usage: '.wasted (reply Photo)',
      example: '.wasted',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 1,
      isEnabled: true
  }
  
  async function uploadToTmpFiles(buffer) {
  
      try {
  
          const form = new FormData()
  
          form.append('file', buffer, {
              filename: 'image.jpg',
              contentType: 'image/jpeg'
          })
  
          const response = await axios.post(
              'https://tmpfiles.org/api/v1/upload',
              form,
              {
                  headers: form.getHeaders()
              }
          )
  
          return response.data.data.url
              .replace('tmpfiles.org/', 'tmpfiles.org/dl/')
  
      } catch (e) {
  
          console.log('Upload Error:', e)
  
          return null
      }
  }
  
  async function handler(m, { sock }) {
  
      try {
  
          let buffer = null
  
          // reply image
          if (
              m.quoted &&
              (
                  m.quoted.mimetype?.includes('image') ||
                  m.quoted.type === 'imageMessage'
              )
          ) {
  
              buffer = await m.quoted.download()
  
          }
  
          // direct image
          else if (
              m.mimetype?.includes('image')
          ) {
  
              buffer = await m.download()
          }
  
          if (!buffer) {
  
              return await m.reply(
                  `❌ Reply / bhejein tasveer\n\nMisaal:\n${pluginConfig.example}`
              )
          }
  
          const uploaded =
              await uploadToTmpFiles(buffer)
  
          if (!uploaded) {
  
              return await m.reply(
                  '❌ Upload tasveer nakaam'
              )
          }
  
          // FIX API
          const api =
              `https://some-random-api.com/canvas/wasted?avatar=${encodeURIComponent(uploaded)}`
  
          const response = await axios.get(api, {
              responseType: 'arraybuffer'
          })
  
          const image = Buffer.from(response.data)
  
          await sock.sendMessage(
              m.chat,
              {
                  image,
                  caption: '💀 *WASTED EFFECT*'
              },
              { quoted: m }
          )
  
      } catch (error) {
  
          console.error('Wasted Error:', error)
  
          await m.reply(
              `❌ *Nakaam*\n\n> ${error.message}`
          )
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
