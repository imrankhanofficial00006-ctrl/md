// cr: Abdul MD
// tools/transkrip — ek file: metadata + code feature (gabungan se engine3/plugins/tools/transkrip.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "transkrip",
  "command": [
    "transkrip",
    "stt",
    "speechtotext",
    "transcribe"
  ],
  "category": "premium",
  "desc": "Convert voice note / audio ke Text (Speech-to-Text)",
  "usage": ".transkrip (reply voice note)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": true,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 2,
  "needs": {
    "apikeys": [
      "groq"
    ],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/transkrip", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/transkrip.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FormData = __hmDef(require("form-data"));
  const axios = __hmDef(require("axios"));
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const { exec } = require("child_process");
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
      name: 'transkrip',
      alias: ['stt', 'speechtotext', 'transcribe'],
      category: 'tools',
      description: 'Convert awaz note / audio ke text (Speech-to-Text)',
      usage: '.transkrip (reply awaz note)',
      example: '.transkrip',
      isOwner: false,
      isPremium: true,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 2,
      isEnabled: true
  };
  function convertToWav(inputPath, outputPath) {
      return new Promise((resolve, reject) => {
          exec(
              `ffmpeg -y -i "${inputPath}" -ar 16000 -ac 1 -f wav "${outputPath}"`,
              { timeout: 30000 },
              (err) => err ? reject(err) : resolve()
          );
      });
  }
  async function transcribeWithGroq(audioBuffer, apiKey) {
      const form = new FormData();
      form.append('file', audioBuffer, { filename: 'audio.wav', contentType: 'audio/wav' });
      form.append('model', 'whisper-large-v3');
      form.append('language', 'id');
      form.append('response_format', 'json');
      const { data } = await axios.post('https://api.groq.com/openai/v1/audio/transcriptions', form, {
          headers: {
              ...form.getHeaders(),
              'Authorization': `Bearer ${apiKey}`
          },
          timeout: 60000,
          maxContentLength: Infinity
      });
      return data.text || '';
  }
  async function handler(m, { sock }) {
      const quoted = m.quoted || m;
      const isAudio = quoted.type === 'audioMessage' || /audio/.test(quoted.mimetype || '');
      if (!isAudio) {
          return m.reply(
              `🎤 *ᴛʀᴀɴsᴋʀɪᴘ*\n\n` +
              `> Reply awaz note ya audio ke liye mengonversi ke text\n` +
              `> Misaal: reply VN → type karein \`${m.prefix}transkrip\``
          );
      }
      const groqKey = config.APIkey?.groq;
      if (!groqKey) {
          return m.reply(
              `❌ *ɢᴀɢᴀʟ*\n\n` +
              `> API Key Groq abhi nahi configured\n` +
              `> Set di config.js → APIkey.groq\n` +
              `> Free mein https://console.groq.com`
          );
      }
      m.react('🎤');
      const tmpDir = path.join(process.cwd(), 'tmp');
      if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true });
      const inputFile = path.join(tmpDir, `stt_${Date.now()}.ogg`);
      const wavFile = path.join(tmpDir, `stt_${Date.now()}.wav`);
      try {
          const buffer = await quoted.download();
          if (!buffer || buffer.length < 1000) {
              m.react('❌');
              return m.reply('❌ Audio bohot chota hai ya nakaam downloaded');
          }
          fs.writeFileSync(inputFile, buffer);
          await convertToWav(inputFile, wavFile);
          const wavBuffer = fs.readFileSync(wavFile);
          const text = await transcribeWithGroq(wavBuffer, groqKey);
          if (!text || text.trim() === '') {
              m.react('❌');
              return m.reply('❌ Nahi sakta hai mendeteksi awaz. Make sure karein audio clear aur nahi bohot chota hai.');
          }
          const duration = Math.ceil(buffer.length / 4000);
          await m.reply(
              `🎤 *ᴛʀᴀɴsᴋʀɪᴘ*\n\n` +
              `╭┈┈⬡「 📝 *ʜᴀsɪʟ* 」\n` +
              `┃\n` +
              `┃ ${text}\n` +
              `┃\n` +
              `╰┈┈⬡\n\n` +
              `> 🤖 Model: Whisper Large V3\n` +
              `> 🌐 Language: Indonesia\n` +
              `> 📊 Size: ~${(buffer.length / 1024).toFixed(1)} KB`
          );
          m.react('✅');
      } catch (error) { globalThis.__haimiyaCatch?.(error);
          m.react('❌');
          if (error.response?.status === 401) {
              return m.reply('❌ API Key Groq ghalat. Check karein config.js → APIkey.groq');
          }
          if (error.response?.status === 429) {
              return m.reply('❌ Rate limit Groq Achieved. Baad mein dobara koshish karein.');
          }
          m.reply(te(m.prefix, m.command, m.pushName));
      } finally {
          [inputFile, wavFile].forEach(f => { try { fs.unlinkSync(f); } catch {} });
      }
  }
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
