// cr: Abdul MD
import sharp from 'sharp'
import { prepareWAMessageMedia } from '@whiskeysockets/baileys'

const URL = global.saluran || 'https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d'
const getThumbUrl = async (u) => { try { const r = await fetch(u, { signal: AbortSignal.timeout(10000) }); if (!r.ok) return undefined; const b = Buffer.from(await r.arrayBuffer()); try { return await sharp(b).resize(300).jpeg({ quality: 60 }).toBuffer() } catch { return b.length < 60000 ? b : undefined } } catch { return undefined } }
const createHighQualityThumbnail = async () => undefined
const THUMB_URL = global.kthumb?.utama || 'https://cdn.zass.in/tlQJc8Qp8I.jpg'

let handler = async (m, { conn, sock }) => {
    const list = [
        {
            arabic: "مَنْ سَارَ عَلىَ الدَّرْبِ وَصَلَ",
            arti: "Item kaun walking par jalannya, toh wo hoga pahunch gaya par tujuannya."
        },
        {
            arabic: "مَنْ صَبَرَ ظَفِرَ",
            arti: "Item kaun bersabar, beruntunglah ia."
        },
        {
            arabic: "مَنْ جَدَّ وَجَدَ",
            arti: "Item kaun bersungguh-sungguh, toh dapatlah ia."
        },
        {
            arabic: "جَالِسْ أَهْلَ الصِّدْقِ وَالوَفَاءِ",
            arti: "Bergaullah ke sath log jo honest aur menepati wada."
        },
        {
            arabic: "مَوَدَّةُ الصَّدِيقِ تَظْهَرُ وَقْتَ الضِّيقِ",
            arti: "Ketulusan pyaar ek Dost hoga tampak mein waqt kesusahan."
        },
        {
            arabic: "وَقْتُ النَّدَمِ لَا يَنْفَعُ",
            arti: "Time penyesalan wo maujood nahi hai gunanya."
        },
        {
            arabic: "خَيْرُ جَلِيسٍ فِي الزَّمَانِ كِتَابٌ",
            arti: "Sebaik-accha Dost sit har Time hai Book."
        },
        {
            arabic: "التَّعَلُّمُ فِي الصِّغَرِ كَالنَّقْشِ عَلَى الحَجَرِ",
            arti: "Study mein Time chota jaise mengukir upar Stone."
        },
        {
            arabic: "لَنْ تَرْجِعَ الأَيَّامُ الَّتِي مَضَتْ",
            arti: "Nahi hoga wapas Day-Day jo ho chuka berlalu."
        },
        {
            arabic: "أَصْلِحْ نَفْسَكَ يَصْلُحْ لَكَ النَّاسُ",
            arti: "Perbaikilah khud, niscaya log doosra hoga accha kepadamu."
        },
        {
            arabic: "فَكِّرْ قَبْلَ أَنْ تَعْزِمَ",
            arti: "Berpikirlah pehle aap bertindak."
        },
        {
            arabic: "مَنْ عَرَفَ بُعْدَ السَّفَرِ اسْتَعَدَّ",
            arti: "Item kaun pata hai jauhnya Journey, toh ia hoga bersiap-Ready."
        },
        {
            arabic: "مَنْ يَزْرَعْ يَحْصُدْ",
            arti: "Item kaun menanam, dialah jo hoga memanen."
        },
        {
            arabic: "خَيْرُ الأَصْحَابِ مَنْ يَدُلُّكَ عَلَى الخَيْرِ",
            arti: "Sebaik-accha Dost hai jo menunjukkanmu par kindness."
        },
        {
            arabic: "لَوْلَا العِلْمُ لَكَانَ النَّاسُ كَالبَهَائِمِ",
            arti: "Kalaulah nahi kyunki Science, niscaya insaan wo jaise Animal."
        },
        {
            arabic: "الصَّبْرُ يُعِينُ عَلَى كُلِّ عَمَلٍ",
            arti: "Patience wo menolong upar tamam Job."
        },
        {
            arabic: "جَرِّبْ وَلَاحِظْ تَكُنْ عَارِفًا",
            arti: "Cobalah aur perhatikanlah, niscaya aap hoga ban gaya log jo pata hai."
        },
        {
            arabic: "اطْلُبِ العِلْمَ مِنَ المَهْدِ إِلَى اللَّحْدِ",
            arti: "Tuntutlah Science se buaian tak liang lahat."
        },
        {
            arabic: "بَيْضَةُ اليَوْمِ خَيْرٌ مِنْ دَجَاجَةِ الغَدِ",
            arti: "Egg aaj zyada accha daripada Chicken esok Day."
        },
        {
            arabic: "الوَقْتُ أَثْمَنُ مِنَ الذَّهَبِ",
            arti: "Time wo zyada valuable daripada Gold."
        },
        {
            arabic: "العَقْلُ السَّلِيمُ فِي الجِسْمِ السَّلِيمِ",
            arti: "Akal jo healthy terletak par Body jo healthy."
        },
        {
            arabic: "عَثْرَةُ القَدَمِ أَسْلَمُ مِنْ عَثْرَةِ اللِّسَانِ",
            arti: "Tergelincirnya Foot zyada Safe daripada tergelincirnya Tongue."
        },
        {
            arabic: "سَلَامَةُ الإِنْسَانِ فِي حِفْظِ اللِّسَانِ",
            arti: "Keselamatan insaan terletak par penjagaan lisannya."
        },
        {
            arabic: "آدَابُ المَرْءِ خَيْرٌ مِنْ ذَهَبِهِ",
            arti: "Adab koi shakhs wo zyada accha daripada Gold perhiasannya."
        },
        {
            arabic: "سُوءُ الخُلُقِ يُعْدِي",
            arti: "Akhlak jo bura wo menular."
        },
        {
            arabic: "آفَةُ العِلْمِ النِّسْيَانُ",
            arti: "Disaster Science hai bhool gaya."
        },
        {
            arabic: "إِذَا صَدَقَ العَزْمُ وَضَحَ السَّبِيلُ",
            arti: "Agar tekad ho chuka round, Road hoga Open roshan."
        },
        {
            arabic: "لَا تَحْتَقِرْ مَنْ دُونَكَ فَلِكُلِّ شَيْءٍ مَزِيَّةٌ",
            arti: "Mat meremehkan log jo mein bawahmu, kyunki har koi cheez ke paas hai pros."
        },
        {
            arabic: "أَصْلُ النَّجَاحِ التَّوَكُّلُ عَلَى اللهِ",
            arti: "Pangkal Success hai tawakal ko Allah."
        },
        {
            arabic: "كُنْ عَالِمًا أَوْ مُتَعَلِّمًا أَوْ مُسْتَمِعًا",
            arti: "Jadilah log alim, ya penuntut Science, ya Listener jo accha."
        },
        {
            arabic: "الحَيَاءُ شُعْبَةٌ مِنَ الإِيمَانِ",
            arti: "Taste sharm wo hai kuch hissa se iman."
        },
        {
            arabic: "الدُّنْيَا مَزْرَعَةُ الآخِرَةِ",
            arti: "World hai Farm jagah bercocok tanam ke liye akhirat."
        },
        {
            arabic: "حَاسِبُوا أَنْفُسَكُمْ قَبْلَ أَنْ تُحَاسَبُوا",
            arti: "Hisablah khud pehle aap dihisab mein Day Calculation."
        },
        {
            arabic: "مَنْ تَأَنَّى نَالَ مَا تَمَنَّى",
            arti: "Item kaun berhati-Heart, niscaya ia hoga memperoleh kya jo ia goal-citakan."
        },
        {
            arabic: "قُلِ الحَقَّ وَلَوْ كَانَ مُرًّا",
            arti: "Katakanlah truth agarche wo Bitter lagta hai."
        }
    ]

    const item = list[Math.floor(Math.random() * list.length)]
    const client = conn || sock
    const thumb = await getThumbUrl(THUMB_URL)
    const highQualityThumbnail = await createHighQualityThumbnail(client, thumb)
    const invisible = '\u200B'.repeat(400)
    const caption = `乂  *Q U O T E S  I S L A M I*\n\n"${item.arabic}"\n\n*Artinya:*\n_${item.arti}_`

    await client.sendMessage(
        m.chat,
        {
            text: `${URL}${invisible}\n\n${caption}`,
            linkPreview: {
                'matched-text': URL,
                matchedText: URL,
                canonicalUrl: URL,
                title: "「 𝐐𝐔𝐎𝐓𝐄𝐒 𝐈𝐒𝐋𝐀𝐌𝐈 」",
                description: "Hikmah & Untaian Golden Quotes Islami",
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

handler.help = ["quotesislami", "quotesislam"]
handler.tags = ["quotes"]
handler.command = ['quotesislami', 'quotesislam', 'islamquotes']
handler.register = true
handler.limit = true

export default handler
