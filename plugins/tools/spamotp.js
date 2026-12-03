// cr: Abdul MD
// misc/spamotp — ek file: metadata + code feature (gabungan se engine6/plugins/misc/spamotp.js)
const __hm = require("../../lib/adapter/e6.js")
const __meta = {
  "name": "spamotp",
  "command": [
    "spamotp"
  ],
  "category": "tools",
  "desc": "",
  "usage": "",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "premium": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/misc").split('\\').join('/')
module.exports = __hm.plugin("misc/spamotp", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/spamotp.js'
  const module = { exports: {} }; const exports = module.exports;
  module.exports = async function (__haimiya_imp, __haimiya_meta) {
  
  const __ni_0 = await __haimiya_imp("axios"); const axios = __ni_0.default;
  
  
  const API = 'https://api.theresav.biz.id/tools/otp'
  const APIKEY = 'hammapi'
  
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms))
  
  let handler = async (m, { conn, args }) => {
    if (!args[0]) throw 'Example:\n.otp 628123456789 5'
  
    const phone = args[0].replace(/\D/g, '')
    const total = Math.min(Math.max(parseInt(args[1]) || 1, 1), 10) // Max 10x
  
    await m.reply(`⏳ Bhej raha ${total} request...`)
  
    let sukses = 0
    let gagal = 0
    const hasil = []
  
    for (let i = 1; i <= total; i++) {
      try {
        const { data } = await axios.get(API, {
          params: {
            phone,
            apikey: APIKEY
          }
        })
  
        sukses++
        hasil.push(`✅ ${i}. ${data.message || 'Success'}`)
      } catch (e) {
        gagal++
        hasil.push(`❌ ${i}. ${e.response?.data?.message || e.message}`)
      }
  
      if (i < total) await delay(1000) // pause 1 second
    }
  
    await conn.reply(
      m.chat,
      `📱 Number: ${phone}
  
  Total: ${total}
  Kamyab: ${sukses}
  Nakaam: ${gagal}
  
  ${hasil.join('\n')}`,
      m
    )
  }
  
  handler.help = ['spamotp <nomor> [jumlah]']
  handler.tags = ['tools']
  handler.premium = true
  handler.command = /^spamotp$/i
  
  const __haimiya_default = handler;
  ;return { default: __haimiya_default };
  }
  
  return module.exports
})
