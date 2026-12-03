// cr: Abdul MD
import sharp from 'sharp'
import { prepareWAMessageMedia } from '@whiskeysockets/baileys'

const URL = global.saluran || 'https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d'
const THUMB_URL = global.kthumb?.utama || 'https://cdn.zass.in/tlQJc8Qp8I.jpg'

let handler = async (m, { conn, sock }) => {
    const list = [
    "Kamu suka kopi nggak? Aku sih suka. Tau kenapa alesannya? Kopi itu ibarat kamu, pahit sih tapi bikin candu jadi pingin terus.",
    "Gajian wo kayak Ex ya? Bisanya sirf ke zariye sebentar sirf.",
    "Word pak haji, ladka jo nahi Namaz Friday disuruh use Skirt mini sirf.",
    "Boro-boro chahte hain Buy karein Period samne, Buy karein seblak sirf abhi bhi mikir nambah ceker kya nahi.",
    "Face lo kayak Money kembalian Candy, ga expected lekin tetep received.",
    "Mat kepedean disapa friendly, kang parkir bhi friendly ke tamam log.",
    "Lo wo jaise Signal mein pelosok, kabhi kabhi missing kabhi kabhi banayein emosi.",
    "Agar baat karein mat ooncha-ooncha, baad mein ketabrak Airplane garuda.",
    "Main kira lo tulus, pata chala lo sirf modus taake mila tebengan Free.",
    "Money rehta hai goceng, gaya selangit kayak sultan minyak se Dubai.",
    "Mat fakhar dibilang Sweet, Sugar aren bhi Sweet lekin banayein semutan.",
    "Camera abhi makin canggih, pyaara nahi sakta dipake ke liye scan Brain lo.",
    "Agar nahi pasand ya kaha samne Face, mat baat karein peeche kayak knalpot bocor.",
    "Dating kyun kayak kredit Motorcycle, agar nahi paid withdrawn dealer.",
    "Tampang pas-pasan, selera selangit, maunya ghoomna phirna ke Mars Free.",
    "Mat pasand ngumbar wada, wada wo Debt, mending lunasin Debt Coffee lo pehle.",
    "Alive lo kebanyakan drama, pantesan ratingnya anjlok mein Eye log.",
    "Nahi usah sok sakht, kena gerimis dikit sirf seedha banayein status udas.",
    "Omonganmu kayak wifi gratisan, asaan nyambung lekin lemot aur bohot Issue.",
    "Best Friend wo aapas mein help karein, nahi pas zaroorat hai naya search karein kayak search karein Signal mein goa.",
    "Nahi usah sok Busy, dichat balesnya teen abad phir kayak prasasti kuno.",
    "Brain lo mat disimpen lagatar ke liye museum, dipake sesekali taake nahi karatan.",
    "Pyaar wo buta, lekin Profit Neighbor lo nahi buta dekhein kelakuan lo.",
    "Penampilan ijazat awesome, lekin Balance rekening mat kayak score test Physics.",
    "Face dua sirf arrogant, agar chahte hain Buy karein bedak na bayarnya dobel.",
    "Wada Sweet lo wo kayak sirup basi, Sweet diawal lekin banayein mules mein end.",
    "Gaya lo ho chuka kayak CEO ternama, Turn patungan eat seedha pura-pura ke toilet.",
    "Sok Sell karein Expensive, halanke agar Discount 90% bhi nahi maujood hai jo chahte hain nawar.",
    "Agar nahi sakta banayein fakhar, Min mat banayein polusi emosi log doosra.",
    "Mulut lo kayak knalpot racing, berisik banget padahal kecepatannya nol besar."
]

    const quote = list[Math.floor(Math.random() * list.length)]
    const client = conn || sock
    const thumb = await getThumbUrl(THUMB_URL)
    const highQualityThumbnail = await createHighQualityThumbnail(client, thumb)
    const invisible = '\u200B'.repeat(400)
    const caption = `乂  *Q U O T E S  B A C O T*\n\n"${quote}"`

    await client.sendMessage(
        m.chat,
        {
            text: `${URL}${invisible}\n\n${caption}`,
            linkPreview: {
                'matched-text': URL,
                matchedText: URL,
                canonicalUrl: URL,
                title: "「 𝐐𝐔𝐎𝐓𝐄𝐒 𝐁𝐀𝐂𝐎𝐓 」",
                description: "Random Quotes Bacot & Sindiran",
                previewType: 0,
                jpegThumbnail: thumb,
                highQualityThumbnail,
                thumbnailUrl: THUMB_URL,
                linkPreviewMetadata: {
                    linkMediaDuration: 0,
                    socialMediaPostType: 4
                }
            },
            favicon: {
                url: THUMB_URL
            }
        },
        { quoted: global.kfmeta || m }
    )
}

handler.help = ["quotesbacot"]
handler.tags = ["quotes"]
handler.command = ['quotesbacot', 'bacot']
handler.register = true
handler.limit = true

export default handler

let cachedThumb = null
async function getThumbUrl(url) {
  if (cachedThumb) return cachedThumb
  try {
    const res = await fetch(url)
    const raw = Buffer.from(await res.arrayBuffer())

    cachedThumb = await sharp(raw)
      .resize(1280, 720, {
        fit: 'cover',
        position: 'center'
      })
      .jpeg({ quality: 90 })
      .toBuffer()
    return cachedThumb
  } catch {
    return Buffer.alloc(0)
  }
}

async function createHighQualityThumbnail(conn, thumb) {
  try {
    if (!thumb || !thumb.length) return null

    const { imageMessage } = await prepareWAMessageMedia(
      { image: thumb },
      {
        upload: conn.waUploadToServer,
        mediaTypeOverride: 'thumbnail-link'
      }
    )

    imageMessage.width = 1280
    imageMessage.height = 720

    return imageMessage
  } catch {
    return null
  }
}
