// cr: Abdul MD
import sharp from 'sharp'
import { prepareWAMessageMedia } from '@whiskeysockets/baileys'

const URL = global.saluran || 'https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d'
const getThumbUrl = async (u) => { try { const r = await fetch(u, { signal: AbortSignal.timeout(10000) }); if (!r.ok) return undefined; const b = Buffer.from(await r.arrayBuffer()); try { return await sharp(b).resize(300).jpeg({ quality: 60 }).toBuffer() } catch { return b.length < 60000 ? b : undefined } } catch { return undefined } }
const createHighQualityThumbnail = async () => undefined
const THUMB_URL = global.kthumb?.utama || 'https://cdn.zass.in/tlQJc8Qp8I.jpg'

let handler = async (m, { conn, sock }) => {
    const list = [
        "ᴊᴀɴɢᴀɴ ʙɪᴄᴀʀᴀ, ʙᴇʀᴛɪɴᴅᴀᴋ ꜱᴀᴊᴀ. ᴊᴀɴɢᴀɴ ᴋᴀᴛᴀᴋᴀɴ, ᴛᴜɴᴊᴜᴋᴋᴀɴ ꜱᴀᴊᴀ. ᴊᴀɴɢᴀɴ ᴊᴀɴᴊɪ, ʙᴜᴋᴛɪᴋᴀɴ ꜱᴀᴊᴀ.",
        "ᴊᴀɴɢᴀɴ ᴘᴇʀɴᴀʜ ʙᴇʀʜᴇɴᴛɪ ᴍᴇʟᴀᴋᴜᴋᴀɴ ʏᴀɴɢ ᴛᴇʀʙᴀɪᴋ ʜᴀɴʏᴀ ᴋᴀʀᴇɴᴀ ꜱᴇꜱᴇᴏʀᴀɴɢ ᴛɪᴅᴀᴋ ᴍᴇᴍʙᴇʀɪ ᴀɴᴅᴀ ᴘᴇɴɢʜᴀʀɢᴀᴀɴ.",
        "ʙᴇᴋᴇʀᴊᴀ ꜱᴀᴀᴛ ᴍᴇʀᴇᴋᴀ ᴛɪᴅᴜʀ. ʙᴇʟᴀᴊᴀʀ ꜱᴀᴀᴛ ᴍᴇʀᴇᴋᴀ ʙᴇʀᴘᴇꜱᴛᴀ. ʜᴇᴍᴀᴛ ꜱᴇᴍᴇɴᴛᴀʀᴀ ᴍᴇʀᴇᴋᴀ ᴍᴇɴɢʜᴀʙɪꜱᴋᴀɴ. ʜɪᴅᴜᴘʟᴀʜ ꜱᴇᴘᴇʀᴛɪ ᴍɪᴍᴘɪ ᴍᴇʀᴇᴋᴀ.",
        "ᴋᴜɴᴄɪ ᴋᴇꜱᴜᴋꜱᴇꜱᴀɴ ᴀᴅᴀʟᴀʜ ᴍᴇᴍᴜꜱᴀᴛᴋᴀɴ ᴘɪᴋɪʀᴀɴ ꜱᴀᴅᴀʀ ᴋɪᴛᴀ ᴘᴀᴅᴀ ʜᴀʟ-ʜᴀʟ ʏᴀɴɢ ᴋɪᴛᴀ ɪɴɢɪɴᴋᴀɴ, ʙᴜᴋᴀɴ ʜᴀʟ-ʜᴀʟ ʏᴀɴɢ ᴋɪᴛᴀ ᴛᴀᴋᴜᴛɪ.",
        "ᴊᴀɴɢᴀɴ ᴛᴀᴋᴜᴛ ɢᴀɢᴀʟ. ᴛᴀᴋᴜᴛʟᴀʜ ʙᴇʀᴀᴅᴀ ᴅɪ ᴛᴇᴍᴘᴀᴛ ʏᴀɴɢ ꜱᴀᴍᴀ ᴛᴀʜᴜɴ ᴅᴇᴘᴀɴ ꜱᴇᴘᴇʀᴛɪ ꜱᴇᴋᴀʀᴀɴɢ.",
        "ꜱᴇᴛɪᴀᴘ ʜᴀʀɪ ᴀᴅᴀʟᴀʜ ᴋᴇꜱᴇᴍᴘᴀᴛᴀɴ ʙᴀʀᴜ ᴜɴᴛᴜᴋ ᴍᴇɴᴊᴀᴅɪ ᴠᴇʀꜱɪ ᴛᴇʀʙᴀɪᴋ ᴅᴀʀɪ ᴅɪʀɪᴍᴜ.",
        "ᴅɪꜱɪᴘʟɪɴ ᴀᴅᴀʟᴀʜ ᴊᴇᴍʙᴀᴛᴀɴ ᴀɴᴛᴀʀᴀ ᴛᴜᴊᴜᴀɴ ᴅᴀɴ ᴘᴇɴᴄᴀᴘᴀɪᴀɴ.",
        "ᴋᴇꜱᴜᴋꜱᴇꜱᴀɴ ᴛɪᴅᴀᴋ ᴅᴀᴛᴀɴɢ ᴋᴇᴘᴀᴅᴀ ᴍᴇʀᴇᴋᴀ ʏᴀɴɢ ᴍᴇɴᴜɴɢɢᴜ, ᴛᴇᴛᴀᴘɪ ᴋᴇᴘᴀᴅᴀ ᴍᴇʀᴇᴋᴀ ʏᴀɴɢ ʙᴇʀᴊᴜᴀɴɢ.",
        "ʀᴀꜱᴀ ꜱᴀᴋɪᴛ ᴋᴀʀᴇɴᴀ ᴅɪꜱɪᴘʟɪɴ ᴊᴀᴜʜ ʟᴇʙɪʜ ʀɪɴɢᴀɴ ᴅᴀʀɪᴘᴀᴅᴀ ʀᴀꜱᴀ ꜱᴀᴋɪᴛ ᴋᴀʀᴇɴᴀ ᴘᴇɴʏᴇꜱᴀʟᴀɴ.",
        "ᴊɪᴋᴀ ᴋᴀᴍᴜ ᴛɪᴅᴀᴋ ᴍᴇᴍʙᴀɴɢᴜɴ ᴍɪᴍᴘɪᴍᴜ, ᴏʀᴀɴɢ ʟᴀɪɴ ᴀᴋᴀɴ ᴍᴇɴʏᴇᴡᴀᴍᴜ ᴜɴᴛᴜᴋ ᴍᴇᴍʙᴀɴɢᴜɴ ᴍɪᴍᴘɪ ᴍᴇʀᴇᴋᴀ.",
        "Sweat jo aap remove karein aaj hai proof struggle ke liye Period samne jo zyada bright.",
        "Mat biarkan Day guzra kal menghabiskan bohot zyada hai Time aaj.",
        "Period samne dimiliki ki taraf se wo log jo yaqeen par beauty Dream-Dream wo log.",
        "Akela batasan ke liye meraih Dream hum hai keragu-raguan hum aaj.",
        "Fall saat baar, bangkit aath baar. Pantang Surrender pehle Destination Achieved.",
        "Jab aap mehsoos kar raha hai chahte hain Surrender, ingatlah wapas Reason kyun aap memulainya.",
        "Fokuslah par kemajuan, sekecil kuch bhi wo, nahi par kesempurnaan.",
        "Courage bukanlah ketiadaan Taste dar, balke Skill ke liye lagatar melangkah agarche dar.",
        "Work sakht defeat bakat jab bakat nahi chahte hain working sakht.",
        "Dream bada nahi kabhi terwujud se zona nyaman jo tang.",
        "Har ahli dulunya hai ek pemula jo nahi kabhi stop berlatih.",
        "Stone Coral jo kokoh terbentuk se deburan Wave jo nahi henti-hentinya.",
        "Mat dar walking slow, takutlah agar aap sirf berdiam diri.",
        "Time Best ke liye menanam Tree hai 20 Year jo phir. Time Best doosra hai abhi.",
        "Kesuksesan berawal se step pehla jo brave aur konsistensi jo terjaga.",
        "Failure hanyalah chance start karne ke liye dobara ke sath zyada intelligent.",
        "Challenge hai kya jo create kar raha hai Alive interesting, aur mengatasinya hai kya jo create kar raha hai Alive bermakna.",
        "Period mushkil nahi bertahan selamanya, lekin log jo tangguh hoga hamesha bertahan.",
        "Percayalah par prosesmu; Pearl valuable zaroorat hai Time aur Pressure ke liye tercipta khoobsurat.",
        "Jadilah pribadi yang lebih baik dari dirimu yang kemarin, bukan dari orang lain."
    ]

    const quote = list[Math.floor(Math.random() * list.length)]
    const client = conn || sock
    const thumb = await getThumbUrl(THUMB_URL)
    const highQualityThumbnail = await createHighQualityThumbnail(client, thumb)
    const invisible = '\u200B'.repeat(400)
    const caption = `乂  *M O T I V A T I O N*\n\n"${quote}"`

    await client.sendMessage(
        m.chat,
        {
            text: `${URL}${invisible}\n\n${caption}`,
            linkPreview: {
                'matched-text': URL,
                matchedText: URL,
                canonicalUrl: URL,
                title: "「 𝐐𝐔𝐎𝐓𝐄𝐒 𝐌𝐎𝐓𝐈𝐕𝐀𝐒𝐈 」",
                description: "Boost your spirits and keep moving forward",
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

handler.help = ["quotesmotivasi"]
handler.tags = ["quotes"]
handler.command = ['quotesmotivasi', 'motivasi']
handler.register = true
handler.limit = true

export default handler
