// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const axios = __hmDef(require("axios"));
const config = __hmDef(require("../../../config.e7.js"));

const musicSessions = new Map();

const pluginConfig = {
  name: 'carimusik',
  alias: ['searchmusik', 'musiksearch', 'cari lagu'],
  category: 'search',
  description: 'Talash karein gana aur siapkan nateeja ke liye downloaded',
  usage: '.carimusik <unwan gana>',
  example: '.carimusik night dancer',
  cooldown: 10,
  energi: 1,
  isEnabled: true,
};

function getApiKey() {
  return config.zeroApi?.neoxr || '';
}

async function handler(m, { sock }) {
  const query = (m.text || m.args?.join(' ') || '').trim();
  if (!query) return m.reply(`🎵 Misaal: ${m.prefix}carimusik night dancer`);

  const key = getApiKey();
  if (!key) return m.reply('❌ API talash Music abhi nahi dikonfigurasi.');

  await m.react('🔎');
  try {
    const { data } = await axios.get('https://api.neoxr.eu/api/song', {
      params: { q: query, apikey: key },
      timeout: 30000,
    });

    const rows = Array.isArray(data?.data) ? data.data : [];
    if (!data?.status || rows.length === 0) {
      await m.react('❌');
      return m.reply('❌ Gana nahi mila.');
    }

    const songs = rows.slice(0, 10).map((item, index) => ({
      title: item.title || `Nateeja ${index + 1}`,
      url: item.url || null,
      user: item.user || null,
      duration: item.duration || 0,
      artwork_url: item.artwork_url || null,
    }));

    musicSessions.set(m.sender, { query, songs, createdAt: Date.now() });

    const text = songs.map((song, i) => `${i + 1}. *${song.title}*${song.user?.username ? ` — ${song.user.username}` : ''}`).join('\n');
    await m.react('✅');
    return sock.sendMessage(m.chat, {
      text: `🎵 *Nateeja Talash MUSIC*\n\n${text}\n\n> Istemal karein *${m.prefix}getmusik <number>* ke liye download kar raha.`,
    }, { quoted: m });
  } catch (error) {
    await m.react('❌').catch(() => {});
    return m.reply(`❌ Nakaam talash kar raha Music: ${error.message}`);
  }
}



Object.defineProperty(__hmExports, "musicSessions", { enumerable: true, get: () => musicSessions });
Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
