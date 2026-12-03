// cr: Abdul MD
// internet/internet-jadwalpuasa — ek file: metadata + code feature (gabungan se engine2/plugins/internet/internet-jadwalpuasa.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "jadwalpuasa"
  ],
  "category": "search",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature jadwalpuasa (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/internet").split('\\').join('/')
module.exports = __hm.plugin("internet/internet-jadwalpuasa", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/internet-jadwalpuasa.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  /**
 * Schedule Roza 
 * -----------------------------
 * Type : Plugins ESM
 * creator : Abdul MD
 Api : https://api.myquran.com
   */
  const axios = __hmDef(require("axios"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
  
    if (!text) {
      return conn.reply(
        m.chat,
        `Naam likhein City
 
 Misaal:
 ${usedPrefix + command} tasikmalaya`,
        m
      )
    }
  
    try {
      const { data: search } = await axios.get(
        `https://api.myquran.com/v3/sholat/kabkota/cari/${encodeURIComponent(text)}`,
        { timeout: 10000 }
      )
  
      if (!search.data.length) throw 'City nahi mila'
  
      const kota = search.data[0]
  
      const { data: jadwalRes } = await axios.get(
        `https://api.myquran.com/v3/sholat/jadwal/${kota.id}/today?tz=Asia/Jakarta`,
        { timeout: 10000 }
      )
  
      const info = jadwalRes.data
      const j = Object.values(info.jadwal)[0]
  
      const caption = `🌙 *SCHEDULE ROZA RAMADAN*
 
 📍 ${info.kabko}
  📅 ${j.tanggal}
  
  Imsak : ${j.imsak}
 Fajr : ${j.subuh}
 
 Maghrib (Kholein Roza) : ${j.maghrib}`
  
      conn.reply(m.chat, caption, m)
  
    } catch (err) {
      console.log(err.message)
      conn.reply(m.chat, 'City nahi mila.', m)
    }
  }
  
  handler.help = ['jadwalpuasa <kota>']
  handler.tags = ['internet']
  handler.command = /^jadwalpuasa$/i
  handler.limit = false
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
