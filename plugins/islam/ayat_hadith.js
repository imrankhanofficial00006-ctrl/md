// cr: Abdul MD
// Random Quranic Ayat & Authentic Roman Urdu Ahadith
'use strict'
const axios = require('axios')

const HADITHS = [
  { text: 'Tamam aamaal ka daromadar niyaton par hai.', ref: 'Sahih Bukhari: 1' },
  { text: 'Tum mein se behtareen shakhs wo hai jo Quran seekhe aur doosron ko sikhaye.', ref: 'Sahih Bukhari: 5027' },
  { text: 'Muskurana bhi sadqa hai.', ref: 'Jami at-Tirmidhi: 1956' },
  { text: 'Pakeezgi aadha imaan hai.', ref: 'Sahih Muslim: 223' },
  { text: 'Jo logon par reham nahi karta, Allah us par reham nahi farmata.', ref: 'Sahih Bukhari: 7376' },
  { text: 'Kamil momin wo hai jis ke akhlaq sab se achhe hon.', ref: 'Jami at-Tirmidhi: 1162' },
  { text: 'Asani paida karo aur mushkilat paida na karo, khushkhabri do aur nafrat na phelao.', ref: 'Sahih Bukhari: 69' }
]

const FALLBACK_AYAT = {
  ar: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا',
  en: 'Indeed, with hardship comes ease.',
  ref: 'Surah Ash-Sharh (94:5)'
}

module.exports = {
  name: 'ayathadith',
  command: ['ayatrandom', 'hadithpk'],
  category: 'islam',
  emoji: '📖',
  plain: true,
  desc: 'Random Quranic Ayat (.ayatrandom) aur Roman Urdu Hadith (.hadithpk) Result karein',
  usage: '',
  run: async ({ command, reply }) => {
    if (command === 'hadithpk') {
      const h = HADITHS[Math.floor(Math.random() * HADITHS.length)]
      return reply([
        '╭───「 📖 *HADITH-E-NABAWI ﷺ* 」───╮',
        `│ "${h.text}"`,
        `│`,
        `│ 📚 *Reference:* ${h.ref}`,
        '╰──────────────────────────────────╯'
      ].join('\n'))
    }
    try {
      const num = Math.floor(Math.random() * 6236) + 1
      const r = await axios.get(`https://api.alquran.cloud/v1/ayah/${num}/editions/quran-uthmani,en.sahih`, { timeout: 12000 })
      const arr = r.data?.data
      if (Array.isArray(arr) && arr.length >= 2) {
        const ar = arr[0]
        const en = arr[1]
        return reply([
          '╭───「 📖 *QURANIC AYAT* 」───╮',
          '',
          ar.text,
          '',
          `*Translation:* ${en.text}`,
          `📚 *Surah:* ${ar.surah?.englishName} (${ar.surah?.number}:${ar.numberInSurah})`,
          '╰─────────────────────────────╯'
        ].join('\n'))
      }
    } catch {}
    return reply(`╭───「 📖 *QURANIC AYAT* 」───╮\n\n${FALLBACK_AYAT.ar}\n\n*Translation:* ${FALLBACK_AYAT.en}\n📚 *Surah:* ${FALLBACK_AYAT.ref}\n╰─────────────────────────────╯`)
  }
}
