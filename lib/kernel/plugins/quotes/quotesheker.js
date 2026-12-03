// cr: Abdul MD
import sharp from 'sharp'
import { prepareWAMessageMedia } from '@whiskeysockets/baileys'

const URL = global.saluran || 'https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d'
const getThumbUrl = async (u) => { try { const r = await fetch(u, { signal: AbortSignal.timeout(10000) }); if (!r.ok) return undefined; const b = Buffer.from(await r.arrayBuffer()); try { return await sharp(b).resize(300).jpeg({ quality: 60 }).toBuffer() } catch { return b.length < 60000 ? b : undefined } } catch { return undefined } }
const createHighQualityThumbnail = async () => undefined
const THUMB_URL = global.kthumb?.utama || 'https://cdn.zass.in/tlQJc8Qp8I.jpg'

let handler = async (m, { conn, sock }) => {
    const list = [
    "Dear kamu yang tertulis di halaman defacementku, Kapan jadi pacarku?",
    "Main rela ko toh Processor yg kepanasan, asalkan kmu yg toh heatsink'y yg har waqt sakta mendinginkan ku.",
    "Nahi usah search karein celah xss , kyunki jab aap ngeklik hatiku ho chuka appeared pop up namamu.",
    "umeed hai ke baad main Success login mein Heart aap ga hoga maujood hai Button logout, aur sessionku ga bakal kabhi expired.",
    "Period main zaroori use teknik symlink bypass ke liye open karein-open karein folder hatimu yg open_basedir enabled.",
    "Khud aur Khud wo jaise PHP aur MySQL jo abhi nahi terkoneksi.",
    "Mat sirf sakta inject hatinya, lekin zaroori sakta patchnya bhi. Taake nahi selingkuh sama hacker doosra.",
    "Main waqai programmer PHP, lekin main nahi hoga php-in aap kyun.",
    "Eneeeng. | Apache? | Km aurat yg sab se Unix yg kabhi main know.",
    "Pyaara, capslock aap ON ya? | nahi, kyun emangnya? | soalnya Name aap ketulis bada bgt mein Heart main.",
    "Main deketin aap sirf ke liye redirect ke Heart temenmu.",
    "Domain sirf sakta parkir, Period cintaku ga sakta parkir dihatimu?",
    "Main ijazat toh pacarmu? | 400 (Bad Request) | Main cium ijazat? | 401 (Authorization Required).",
    "aap pata ga bedanya aap sama sintax PHP, agar sintax PHP wo mushkil dihafalin agar aap wo mushkil dilupain.",
    "Menjaring hatimu ke zariye komputerku hai Skill utamaku.",
    "Agar pyaar wo Array, toh cintaku padamu nahi kabhi empty agar mein unset().",
    "SQLI ( Structured Query Love Injection ) chal raha hai mein hatimu.",
    "Main chahta hoon aap rm -rf na tamam Ex mein Brain mu, akulah root Heart aap.",
    "Senyumu jaise cooler jo menyejukan hatiku jab ho raha overclock.",
    "aap hai terminalku, kahan main menghabiskan waktuku ke liye mengetikan beribu Row code pyaar untukmu.",
    "hatiku jaise vps sirf untukmu sirf nahi shared hosting yg sakta tumpuk berbagai domain pyaar.",
    "Mat men-dualboot-na hatiku kepadamu.",
    "cintaku na ku Ctrl+A phir na ku Ctrl+C aur na ku Ctrl+V exact folder mein system hatimu.",
    "Cintamu jaise TeamViewer jo hamesha mengendalikan hatiku.",
    "pyaar hum nahi hoga sakta dipisahkan agarche setebal kuch bhi wo firewall...!!",
    "while (alive) { love(you); } // Infinite loop pyaar jo nahi hoga kabhi stop.",
    "Aap wo jaise git commit -m 'final love', keputusan Best jo kabhi kupush ke repo hidupku.",
    "Mat kabhi git reset --hard Memory khoobsurat jo ho chuka kabhi hum branch saath.",
    "Cintaku padamu jaise kernel Linux, hamesha open source, stabil, aur Ready running 24/7.",
    "Error di kodingan bisa kudebug dengan mudah, tapi error saat melihat senyum manismu bikin otakku stuck selamanya."
]

    const quote = list[Math.floor(Math.random() * list.length)]
    const client = conn || sock
    const thumb = await getThumbUrl(THUMB_URL)
    const highQualityThumbnail = await createHighQualityThumbnail(client, thumb)
    const invisible = '\u200B'.repeat(400)
    const caption = `乂  *Q U O T E S  H A C K E R*\n\n"${quote}"`

    await client.sendMessage(
        m.chat,
        {
            text: `${URL}${invisible}\n\n${caption}`,
            linkPreview: {
                'matched-text': URL,
                matchedText: URL,
                canonicalUrl: URL,
                title: "「 𝐐𝐔𝐎𝐓𝐄𝐒 𝐇𝐀𝐂𝐊𝐄𝐑 」",
                description: "Cyberpunk & Hacker Thoughts",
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

handler.help = ["quoteshacker"]
handler.tags = ["quotes"]
handler.command = ['quoteshacker', 'heker']
handler.register = true
handler.limit = true

export default handler
