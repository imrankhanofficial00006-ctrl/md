// cr: Abdul MD
// 🔮 .ramalan [zodiak] -> ramalan Daily funny (hiburan). Nateeja sama sepanjang din ke liye zodiak jo sama.
// Baghair zodiak: istemal karein tareekh Born mein Profile (.setbirthday), agar abhi nahi maujood hai type karein zodiaknya.
import crypto from 'crypto'
import { adapt } from '../../lib/engine/plugins.js'
import { wibDay, wibDate } from '../../lib/engine/features.js'

const ZODIAK = [
    { n: 'capricorn', nama: 'Capricorn', e: '🐐', a: [12, 22], b: [1, 19] },
    { n: 'aquarius', nama: 'Aquarius', e: '🏺', a: [1, 20], b: [2, 18] },
    { n: 'pisces', nama: 'Pisces', e: '🐟', a: [2, 19], b: [3, 20] },
    { n: 'aries', nama: 'Aries', e: '🐏', a: [3, 21], b: [4, 19] },
    { n: 'taurus', nama: 'Taurus', e: '🐂', a: [4, 20], b: [5, 20] },
    { n: 'gemini', nama: 'Gemini', e: '👯', a: [5, 21], b: [6, 20] },
    { n: 'cancer', nama: 'Cancer', e: '🦀', a: [6, 21], b: [7, 22] },
    { n: 'leo', nama: 'Leo', e: '🦁', a: [7, 23], b: [8, 22] },
    { n: 'virgo', nama: 'Virgo', e: '🌾', a: [8, 23], b: [9, 22] },
    { n: 'libra', nama: 'Libra', e: '⚖️', a: [9, 23], b: [10, 22] },
    { n: 'scorpio', nama: 'Scorpio', e: '🦂', a: [10, 23], b: [11, 21] },
    { n: 'sagitarius', nama: 'Sagitarius', e: '🏹', a: [11, 22], b: [12, 21] }
]
const ALIAS = { sagittarius: 'sagitarius', sagitarious: 'sagitarius', kambing: 'capricorn', aquarious: 'aquarius' }

const CINTA = [
    'Ada yang diam-diam memperhatikanmu hari ini, mungkin dari grup chat yang sama.',
    'Mat gengsi reply kar raha hai Message duluan, hasilnya sakta Sweet.',
    'Partner ya gebetan ho raha zaroorat hai didengarkan, nahi dinasihati.',
    'Dhyaan se galat send karein Sticker, ho sakta hai Material obrolan lamba.',
    'Hubunganmu halka garam jaise es Tea jo abhi nahi sempat thanda: Tasty, asal fast drunk.',
    'Purana wala nahi kabar shayad appeared. Sukoon, reply karein seperlunya sirf.',
    'Khud koi masla nahi. Aaj aap justru zyada nyaman ke sath khud khud.',
    'Ungkapkan perasaan dengan jelas, jangan lewat kode-kodean yang bikin lelah.'
]
const KARIR = [
    'Ide kecil yang kamu simpan kemarin ternyata layak dicoba hari ini.',
    'Kerjakan jo sab se sust pehle, sisanya hoga terasa halka.',
    'Atasan ya Lecturer ho raha mein mood accha, manfaatkan ke liye pooch raha hai.',
    'Fokus ek Task ek Time. Multitasking aaj sirf banayein sar dard.',
    'Rekan Work hoga menawarkan Help. Accept sirf, mat sok strong.',
    'Deadline terasa paas, lekin aap zyada Ready se jo aap kira.',
    'Day jo pas ke liye study skill naya, das minute pun sirf.',
    'Hindari debat kusir di grup kerja. Menang debat tidak menambah gaji.'
]
const UANG = [
    'Pengeluaran kecil yang tak terasa mulai menumpuk. Cek dompet digitalmu.',
    'Maujood hai rezeki nahi terduga, shayad bentuknya traktiran, shayad Discount.',
    'Tahan pehle belanja impulsif, keranjang belanja sakta waiting pahunch gaya kal.',
    'Menabung 10 thousand aaj zyada accha daripada berniat 1 million Month samne.',
    'Dhyaan se pinjam-meminjam, yaad dilayein ke sath polite agar maujood hai jo bhool gaya.',
    'Chance Extra Income aaya se Hobby jo dauran ye aap remehkan.',
    'Aaj Safe buy karne ke liye sahi wala-sahi needed, nahi jo sekadar funny.',
    'Bayar tagihan lebih awal, hatimu akan lebih tenang.'
]
const SEHAT = [
    'Minum air putih lebih banyak, badanmu sedang minta tolong.',
    'Sleep zyada start aaj raat, begadang sirf Win mein Notification.',
    'Road Foot sebentar, kepalamu zaroorat hai Air fresh.',
    'Kam karein Coffee aur camilan Sweet, perutmu ho raha sensitif.',
    'Regangkan Body har ek jam. Punggungmu hoga berterima dein.',
    'Energy ho raha full, pyaara agar dihabiskan ke liye rebahan seharian.',
    'Istirahatkan Eye se Screen sejenak, dua tens second pun berarti.',
    'Badan fit, mood mudah naik turun. Dengarkan musik kesukaanmu.'
]
const NASIHAT = [
    'Bernapas dulu sebelum membalas pesan yang bikin kesal.',
    'Nahi tamam hal zaroorat completed aaj.',
    'Aap pehle hi kar raha hai bohot hal, bhoolna mat fakhar par khud.',
    'Step chota jo konsisten defeat lompatan bada jo bohot sirf.',
    'Dein khud Permission ke liye rest baghair Taste bersalah.',
    'Muskurahat chota aaj sakta menular zyada door se jo aap kira.',
    'Mat bandingkan bab satumu ke sath bab das log doosra.',
    'Kalau ragu, pilih yang membuat tidurmu nyenyak.'
]
const WARNA = ['Merah muda', 'White', 'Blue Sky', 'Green mint', 'Purple lavender', 'Yellow pastel', 'Orange', 'Black', 'Krem', 'Merah maroon']
const JAM = ['06.00', '08.30', '10.15', '12.00', '13.45', '15.30', '17.00', '19.15', '20.45', '22.00']

// PRNG deterministik se seed text
function seeded(seed) {
    let h = crypto.createHash('sha256').update(seed).digest()
    let i = 0
    return (n) => {
        if (i + 4 > h.length) { h = crypto.createHash('sha256').update(h).digest(); i = 0 }
        const v = h.readUInt32BE(i); i += 4
        return v % n
    }
}

const bintang = (n) => ''.repeat(n) + '🤍'.repeat(5 - n)

function cariZodiak(input) {
    let s = String(input || '').toLowerCase().trim()
    s = ALIAS[s] || s
    return ZODIAK.find((z) => z.n === s)
}

function dariTanggal(d, bln) {
    return ZODIAK.find((z) => (bln === z.a[0] && d >= z.a[1]) || (bln === z.b[0] && d <= z.b[1]))
}

let handler = async (m, { args, usedPrefix, command }) => {
    let z = cariZodiak(args[0])
    if (!z && !args[0]) {
        const lahir = global.kdb.data.users[m.sender]?.birthday // format d-m-yyyy
        const [d, bln] = String(lahir || '').split('-').map(Number)
        if (d && bln) z = dariTanggal(d, bln)
    }
    if (!z) {
        return m.reply(`🔮 *RAMALAN DAILY* 🔮\n\nType karein zodiakmu:\n${usedPrefix}${command} leo\n\n List: ${ZODIAK.map((x) => x.n).join(', ')}\n Nahi pata hai zodiakmu? Check karein ke sath ${usedPrefix}zodiak`)
    }

    const hari = wibDay()
    const r = seeded(`${hari}|${z.n}`)
    const skor = { cinta: r(5) + 1, karir: r(5) + 1, uang: r(5) + 1, sehat: r(5) + 1 }
    const umum = Math.round((skor.cinta + skor.karir + skor.uang + skor.sehat) / 4)
    const tanggal = wibDate().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

    await m.reply([
        `${z.e} *RAMALAN ${z.nama.toUpperCase()}* ${z.e}`,
        `${tanggal}`,
        '',
        `Keberuntungan: ${bintang(umum)}`,
        '',
        `*Cinta* ${bintang(skor.cinta)}\n${CINTA[r(CINTA.length)]}`,
        '',
        `💼 *Karier* ${bintang(skor.karir)}\n${KARIR[r(KARIR.length)]}`,
        '',
        `💹 *Keuangan* ${bintang(skor.uang)}\n${UANG[r(UANG.length)]}`,
        '',
        `*Kesehatan* ${bintang(skor.sehat)}\n${SEHAT[r(SEHAT.length)]}`,
        '',
        `Number hoki: *${r(10)}${r(10)}* & *${r(90) + 10}*`,
        `🎨 Color hoki: *${WARNA[r(WARNA.length)]}*`,
        `⏰ Ghanta hoki: *${JAM[r(JAM.length)]}* WIB`,
        '',
        `_${NASIHAT[r(NASIHAT.length)]}_`,
        '',
        'Ramalan ini hanya hiburan ya~'
    ].join('\n'))
}

handler.help = ['ramalan [zodiak]']
handler.tags = ['fun']
handler.command = ['ramalan']
handler.exp = 0

export default adapt(handler, { category: 'fun' })
