// cr: Abdul MD
// fun/sound-sad — ek file: metadata + code feature (gabungan se engine2/plugins/fun/sound-sad.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "sad"
  ],
  "category": "fun",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature sad (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/sound-sad", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/sound-sad.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  let handler = async (m, { conn, args }) => {
    const sadNumber = parseInt(args[0] || '', 10)
  
    if (isNaN(sadNumber) || sadNumber < 1 || sadNumber > 34) {
      throw 'Meherbani kar ke Number likhein darmiyan 1 aur 34\nExample: .sad 2'
    }
  
    const sadQuotes = [
      '🥀 Kadang yang paling menyakitkan adalah berpura-pura baik-baik saja.',
      '🌧️ Nahi tamam wound nazar aa raha hai, nahi tamam tangis sunayi de raha hai.',
      '💔 Kuch log hadir sirf ke liye ban gaya Memory.',
      '🕊️ Main study melepaskan agarche Heart abhi ready nahi hai.',
      '🌙 Night hamesha pata hai kya jo Failed disembunyikan muskurahat.',
      '🍂 Jo gaya abhi nahi zaroor galat, jo bertahan abhi nahi zaroor khush.',
      '🎭 Muskurana nahi berarti nahi injured.',
      '☔ Rain mengajarkan ke nahi tamam jo fall hoga wapas.',
      '🫀 Maujood hai yaad aati hai jo select kar raha hai chup daripada mengganggu.',
      '🌑 Kabhi kabhi disappeared zyada asaan daripada explaining Feeling.',
      '🍃 Memory nahi kabhi waqai gaya.',
      '🌊 Jo tenggelam nahi tubuhku, balke harapanku.',
      '🖤 Kuch wound sirf sakta save hota hai, nahi diceritakan.',
      '✨ Main bilkul theek sirf, Word kebohongan jo sab se aksar diucapkan.',
      '🌹 Cinta yang tulus kadang berakhir dengan perpisahan.'
    ]
  
    const randomQuote =
      sadQuotes[Math.floor(Math.random() * sadQuotes.length)]
  
    const audioUrl = `https://github.com/Rangelofficial/Sad-Music/raw/main/audio-sad/sad${sadNumber}.mp3`
  
    const res = await fetch(audioUrl)
    if (!res.ok) throw 'Failed! Download nahi ho saka audio.'
  
    const audioBuffer = Buffer.from(await res.arrayBuffer())
  
    const thumbUrl = 'https://files.catbox.moe/y5b7l6.jpg'
    const thumb = (
      await axios.get(thumbUrl, {
        responseType: 'arraybuffer'
      })
    ).data
  
    await conn.sendMessage(
      m.chat,
      {
        text: `https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d${'\u2063'.repeat(500)}
  
  🎧 *Sad Music #${sadNumber}*
  
  ${randomQuote}`,
        linkPreview: {
          'matched-text': 'https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d',
          title: '🎧 Sad Music',
          description: randomQuote,
          previewType: 0,
          jpegThumbnail: thumb
        }
      },
      { quoted: m }
    )
  
    await conn.sendMessage(
      m.chat,
      {
        audio: audioBuffer,
        mimetype: 'audio/mpeg',
        ptt: false
      },
      { quoted: m }
    )
  }
  
  handler.help = ['sad <nomor>']
  handler.tags = ['sound']
  handler.command = /^sad$/i
  handler.limit = true
  
  handler.register = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
