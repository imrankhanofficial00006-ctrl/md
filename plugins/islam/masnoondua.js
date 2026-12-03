// cr: Abdul MD
'use strict'
const DUAIN = [
  { t: 'Khana Khane Se Pehle', ar: 'بِسْمِ اللّٰہِ وَعَلٰی بَرَکَۃِ اللّٰہِ', ur: 'Allah ke naam se aur Allah ki barkat ke sath.' },
  { t: 'Ilm Mein Izafe Ki Dua', ar: 'رَبِّ زِدْنِیْ عِلْمًا', ur: 'Aye mere Rab! Mere ilm mein izafa farma.' },
  { t: 'Ghar Se Nikalne Ki Dua', ar: 'بِسْمِ اللّٰہِ تَوَکَّلْتُ عَلَی اللّٰہِ', ur: 'Allah ke naam se, main ne Allah par bharosa kiya.' },
  { t: 'Sone Se Pehle Ki Dua', ar: 'اَللّٰھُمَّ بِاسْمِکَ اَمُوْتُ وَاَحْیَا', ur: 'Aye Allah! Tere hi naam ke sath marta hun aur jeeta hun.' },
  { t: 'Safar Ki Dua', ar: 'سُبْحَانَ الَّذِیْ سَخَّرَ لَنَا ھٰذَا', ur: 'Paak hai wo zaat jis ne is sawari ko hamare qabu mein kar diya.' }
]
module.exports = {
  name: 'masnoondua',
  command: ['dua', 'masnoon', 'masnoondua'],
  category: 'islam',
  emoji: '🤲',
  desc: 'Rozmarra ki Masnoon Duain Arabi aur Roman Urdu tarjume ke sath',
  usage: '',
  run: async ({ reply }) => {
    const d = DUAIN[Math.floor(Math.random() * DUAIN.length)]
    return reply([
      `╭───「 🤲 *${d.t.toUpperCase()}* 」`,
      `│`,
      `│ *Arabi:* ${d.ar}`,
      `│`,
      `│ *Tarjuma:* ${d.ur}`,
      `╰──────────────────────────`
    ].join('\n'))
  }
}
