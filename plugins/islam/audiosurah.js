// cr: Abdul MD
// islamic/audiosurah — ek file: metadata + code feature (gabungan se engine2/plugins/islamic/audiosurah.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "audiosurah",
    "audiosurat",
    "murotalsurah",
    "quranaudio"
  ],
  "category": "islam",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature audiosurah (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/islamic").split('\\').join('/')
module.exports = __hm.plugin("islamic/audiosurah", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/audiosurah.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  /**
   * Creator : Abdul MD
   * 
   * note : don't claim this code
   */
  
  const axios = __hmDef(require("axios"));
  
  let quranCache = null;
  
  const getQuranData = async () => {
  	if (quranCache) return quranCache;
  	const res = await axios.get('https://raw.githubusercontent.com/penggguna/QuranJSON/master/quran.json', { timeout: 20000 });
  	if (Array.isArray(res.data)) {
  		quranCache = res.data;
  		return quranCache;
  	}
  	throw new Error('Data Al-Quran ghalat hai.');
  };
  
  const handler = async (m, { sock, conn, hirara, text, usedPrefix, command, reply }) => {
  	const client = sock || conn || hirara || global.mainSock;
  
  	if (!text || !text.trim()) {
  		const exampleText = `📖 *AUDIO MUROTTAL SURAH AL-QURAN*\n\n` +
  			`Istemal karein number surah *(1 - 114)* ya naam surah.\n\n` +
  			`• *Misaal:* \`${usedPrefix + command} 1\`\n` +
  			`• *Misaal:* \`${usedPrefix + command} Al-Fatihah\`\n` +
  			`• *Misaal:* \`${usedPrefix + command} Yasin\`\n\n` +
  			`*List Surah Populer:*\n` +
  			`• 1 : Al-Fatihah (Pembuka)\n` +
  			`• 2 : Al-Baqarah (Cow Betina)\n` +
  			`• 3 : Ali 'Imran (Family Imran)\n` +
  			`• 4 : An-Nisa' (Aurat)\n` +
  			`• 18 : Al-Kahf (Penghuni Cave)\n` +
  			`• 36 : Yasin (Yasin)\n` +
  			`• 55 : Ar-Rahman (Maha Pengasih)\n` +
  			`• 56 : Al-Waqi'ah (Din Kiamat)\n` +
  			`• 67 : Al-Mulk (Kingdom)\n` +
  			`• 112 : Al-Ikhlas (Ikhlas)\n` +
  			`• 113 : Al-Falaq (Waqt Fajr)\n` +
  			`• 114 : An-Nas (Insaan)`;
  		return reply(exampleText);
  	}
  
  	reply(global.mess?.loading || global.mess?.wait || '⏳ _Sedang fetch kar raha hai data murottal surah..._');
  
  	try {
  		const surahData = await getQuranData();
  		const input = text.trim();
  		let selectedSurah = null;
  
  		if (!isNaN(input) && Number(input) >= 1 && Number(input) <= 114) {
  			const num = Number(input);
  			selectedSurah = surahData.find(s => s.number_of_surah == num);
  		} else {
  			const inputClean = input.toLowerCase().replace(/[^a-z0-9]/g, '');
  			selectedSurah = surahData.find(s => {
  				const nameClean = (s.name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  				const idClean = (s.name_translations?.id || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  				const enClean = (s.name_translations?.en || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  				return nameClean === inputClean || idClean === inputClean || enClean === inputClean;
  			});
  		}
  
  		if (!selectedSurah) {
  			return reply(`❌ Surah *"${text}"* nahi mila!\n\nMake sure karein number maujood hai mein rentang 1 - 114 ya naam surah exact. Misaal: *${usedPrefix + command} Al-Mulk*`);
  		}
  
  		const audioUrl = selectedSurah.recitation;
  		const surahNum = selectedSurah.number_of_surah;
  		const surahNameLatin = selectedSurah.name;
  		const surahNameAr = selectedSurah.name_translations?.ar || '';
  		const surahMeaning = selectedSurah.name_translations?.id || selectedSurah.name_translations?.en || '';
  		const totalAyah = selectedSurah.number_of_ayah;
  		const place = selectedSurah.place === 'Mecca' ? 'Makkiyah' : 'Madaniyah';
  
  		const infoCaption = `🎧 *AUDIO MUROTTAL AL-QURAN* 📖\n\n` +
  			`• 🔢 *Surah Ke:* ${surahNum} se 114\n` +
  			`• 📜 *Naam Surah:* ${surahNameLatin} (${surahNameAr})\n` +
  			`• 💡 *Meaning Surah:* ${surahMeaning}\n` +
  			`• 🔢 *Amount Ayat:* ${totalAyah} Ayat\n` +
  			`• 📍 *Jagah Down:* ${place}\n\n` +
  			`_Mengirimkan audio murottal Complete..._ 🎙️`;
  
  		await reply(infoCaption);
  
  		await client.sendMessage(m.chat, {
  			audio: { url: audioUrl },
  			mimetype: 'audio/mpeg',
  			ptt: false,
  			fileName: `Surah_${surahNum}_${surahNameLatin.replace(/\s+/g, '_')}.mp3`
  		}, { quoted: m });
  
  	} catch (error) {
  		console.error('[AUDIOSURAH ERROR]', error);
  		reply(`❌ Nakaam fetch kar raha hai audio surah: ${error.message || error}`);
  	}
  };
  
  handler.help = ['audiosurah <nomor/nama>', 'audiosurat <nomor/nama>'];
  handler.tags = ['islamic'];
  handler.command = ['audiosurah', 'audiosurat', 'murottal', 'murotalsurah', 'quranaudio'];
  handler.category = 'islamic';
  handler.description = 'Dengarkan lantunan audio murottal Al-Quran per surah (1 - 114)';
  handler.limit = true;
  handler.register = true;
  
  const __hmDefault = handler;
  
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
