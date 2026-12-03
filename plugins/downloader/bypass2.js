// cr: Abdul MD
// downloader/bypass2 — ek file: metadata + code feature (gabungan se engine2/plugins/downloader/bypass2.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "bypasslink2"
  ],
  "category": "downloader",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature bypasslink2 (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/downloader").split('\\').join('/')
module.exports = __hm.plugin("downloader/bypass2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/bypass2.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  const HEADERS = {
    accept: '*/*',
    'accept-language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
    'cache-control': 'no-cache',
    pragma: 'no-cache',
    'sec-ch-ua': '"Mises";v="141", "Not?A_Brand";v="8", "Chromium";v="141"',
    'sec-ch-ua-mobile': '?1',
    'sec-ch-ua-platform': '"Android"',
    'sec-fetch-dest': 'empty',
    'sec-fetch-mode': 'cors',
    'sec-fetch-site': 'same-origin',
    Referer: 'https://bypass-links.com/'
  }
  
  async function getToken() {
    const { data } = await axios.get(
      'https://bypass-links.com/api/token',
      {
        headers: HEADERS
      }
    )
  
    if (!data?.token) throw 'Failed hasil kar raha hai bypass token.'
  
    return data.token
  }
  
  async function bypassLink(url) {
    const bypass_token = await getToken()
  
    const { data } = await axios.post(
      'https://bypass-links.com/api/bypass',
      {
        url,
        bypass_token
      },
      {
        headers: {
          ...HEADERS,
          'content-type': 'application/json'
        }
      }
    )
  
    return data
  }
  
  let handler = async (m, { text }) => {
    if (!text) {
      throw `URL daalein jo chahte hain dibypass.
  
  Misaal:
  .bypass https://linkvertise.com/xxxx`
    }
  
    await m.reply('⏳ Ho raha membypass link...')
  
    try {
      const res = await bypassLink(text.trim())
  
      if (!res) throw 'Maujood nahi hai respon se server.'
  
      let hasil = `乂 *BYPASS LINK*\n\n`
      hasil += `🔗 *Input:*\n${text.trim()}\n\n`
  
      if (res.result)
        hasil += `✅ *Nateeja:*\n${res.result}\n\n`
  
      if (res.url)
        hasil += `🌐 *URL:*\n${res.url}\n\n`
  
      if (res.destination)
        hasil += `🎯 *Destination:*\n${res.destination}\n\n`
  
      if (res.message)
        hasil += `💬 *Paigham:*\n${res.message}\n\n`
  
      hasil += '```'
      nateeja += JSON.stringify(res, null, 2)
      nateeja += '```'
  
      m.reply(hasil)
    } catch (e) {
      console.error(e)
  
      m.reply(
        `❌ Nakaam membypass link.\n\n${
          e?.response?.data
            ? JSON.stringify(e.response.data, null, 2)
            : e.message || e
        }`
      )
    }
  }
  
  handler.help = ['bypass2 <url>']
  handler.tags = ['tools']
  handler.command = ['bypass2', 'bypasslink2']
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
