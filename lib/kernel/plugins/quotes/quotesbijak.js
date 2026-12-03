// cr: Abdul MD
import sharp from 'sharp'
import { prepareWAMessageMedia } from '@whiskeysockets/baileys'

const URL = global.saluran || 'https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d'
const getThumbUrl = async (u) => { try { const r = await fetch(u, { signal: AbortSignal.timeout(10000) }); if (!r.ok) return undefined; const b = Buffer.from(await r.arrayBuffer()); try { return await sharp(b).resize(300).jpeg({ quality: 60 }).toBuffer() } catch { return b.length < 60000 ? b : undefined } } catch { return undefined } }
const createHighQualityThumbnail = async () => undefined
const THUMB_URL = global.kthumb?.utama || 'https://cdn.zass.in/tlQJc8Qp8I.jpg'

let handler = async (m, { conn, sock }) => {
    const list = [
    "Keyakinan merupakan suatu pengetahuan di dalam hati, jauh tak terjangkau oleh bukti.",
    "Taste khush aur nahi khush nahi comes from se kya jo aap miliki, lekin comes from se thought aap.",
    "Sick mein struggle wo sirf temporary. Lekin agar Surrender, Taste sick wo hoga terasa selamanya.",
    "Sirf koi shakhs jo dar jo sakta bertindak brave. Baghair Taste dar wo maujood nahi hai courage.",
    "Jadilah diri aap khud. Kaun dobara jo sakta melakukannya zyada accha ketimbang diri aap khud?",
    "Chance aap ke liye Success hamesha sakta diukur ki taraf se seberapa bada Trust aap par diri khud.",
    "Kebanggaan hum jo Biggest hai nahi nahi kabhi Failed, lekin bangkit wapas har baar hum fall.",
    "Ek Job jo sab se nahi kunjung sakta completed hai Job jo nahi kunjung kabhi started.",
    "Thought aap jaise api jo zaroorat ON kiya gaya, nahi bejana jo menanti ke liye filled.",
    "Honesty hai Stone penjuru se tamam kesuksesan. Pengakuan hai motivasi Strongest.",
    "Tamam koi cheez rakhta hai kesudahan, jo ho chuka ended biarlah berlalu aur yakinlah tamam hoga bilkul theek sirf.",
    "Har second sangatlah valuable kyunki Time jaanta hai bohot hal, Included secret Heart.",
    "Agar aap nahi find kiya Book jo aap search karein mein rak, toh tulislah khud.",
    "Agar hatimu bohot feeling sick, toh belajarlah ke liye nahi de raha hai Taste sick par log doosra.",
    "Alive nahi selamanya ke bare mein Partner.",
    "House nahi sirf ek jagah, lekin wo hai Feeling.",
    "Select karein kahan: Log jo memimpikan kesuksesan ya log jo membuatnya ban gaya kenyataan?",
    "Nahi khush jo menjadikan hum bersyukur, lekin ke sath bersyukurlah jo hoga menjadikan Alive hum khush.",
    "Main waqai chup. Lekin Main nahi buta.",
    "Aap nahi sakta menyiram Flower jo wilted, lekin Aap kar sakte hain menanam Flower naya wala ke sath Hope jo zyada accha.",
    "Mat kabhi menyesali sehari pun mein hidupmu. Day accha memberimu happiness, Day bura memberimu EXP.",
    "Patience bukanlah Skill ke liye waiting, balke kaise hum bersikap waqt ho raha waiting.",
    "Log jo strong bukanlah log jo nahi kabhi rona, balke log jo Fixed tegar agarche air matanya mengalir.",
    "Kindness jo aap tanam aaj shayad nahi berbuah esok Day, lekin zaroor hoga berbuah par waktunya.",
    "Time hai Sword; agar Aap nahi memanfaatkannya ke sath bijak, ia jo hoga menebasmu.",
    "Forgiving nahi berarti bhool raha hai, lekin melepaskan beban mein Heart agar sakta melangkah zyada halka.",
    "Kekayaan sejati bukanlah ke bare mein seberapa bohot jo aap miliki, balke seberapa thora kebutuhanmu ke liye mehsoos kar raha hai sirf.",
    "Kabhi kabhi hum zaroori tersesat pehle ke liye find kiya Road Best jo abhi nahi kabhi terpikirkan.",
    "Belajarlah merendah pahunch gaya maujood nahi hai ek pun jo sakta merendahkanmu.",
    "Chup hai Answer Best ke liye log jo nahi menghargai perkataanmu.",
    "Kelemahan Biggest hum hai asaan Surrender. Method sab se zaroor ke liye Success hai hamesha trying ek baar dobara.",
    "Mat membandingkan prosesmu ke sath log doosra, kyunki Rainbow aur Star bersinar par Time jo different.",
    "Ketenangan batin dimulai saat kamu berhenti membiarkan tindakan orang lain mengendalikan emosimu."
]

    const quote = list[Math.floor(Math.random() * list.length)]
    const client = conn || sock
    const thumb = await getThumbUrl(THUMB_URL)
    const highQualityThumbnail = await createHighQualityThumbnail(client, thumb)
    const invisible = '\u200B'.repeat(400)
    const caption = `乂  *W I S E  Q U O T E S*\n\n"${quote}"`

    await client.sendMessage(
        m.chat,
        {
            text: `${URL}${invisible}\n\n${caption}`,
            linkPreview: {
                'matched-text': URL,
                matchedText: URL,
                canonicalUrl: URL,
                title: "「 𝐐𝐔𝐎𝐓𝐄𝐒 𝐁𝐈𝐉𝐀𝐊 」",
                description: "Think wise, live better",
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

handler.help = ["quotesbijak"]
handler.tags = ["quotes"]
handler.command = ['quotesbijak', 'bijak']
handler.register = true
handler.limit = true

export default handler
