// cr: Abdul MD
// tts/ttselon — ek file: metadata + code feature (gabungan se engine3/plugins/tts/ttselon.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "ttselon",
  "command": [
    "ttselon",
    "elontts",
    "ttselonmusk"
  ],
  "category": "audio",
  "desc": "Text to Speech ke sath Audio Elon Musk",
  "usage": ".ttselon <text>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 15,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tts").split('\\').join('/')
module.exports = __hm.plugin("tts/ttselon", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ttselon.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const { spawn } = require("child_process");
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { saluranCtx } = require("../../lib/ext/src/lib/haimiya-context.js");
  const pluginConfig = {
    name: "ttselon",
    alias: ["elontts", "ttselonmusk"],
    category: "audio",
    description: "Text to Speech ke sath awaz Elon Musk",
    usage: ".ttselon <text>",
    example: ".ttselon To Mars!",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 15,
    energi: 1,
    isEnabled: true,
  };
  
  function convertToOpus(inputPath, outputPath) {
    return new Promise((resolve, reject) => {
      const ffmpeg = spawn("ffmpeg", [
        "-i",
        inputPath,
        "-c:a",
        "libopus",
        "-b:a",
        "64k",
        "-vbr",
        "on",
        "-compression_level",
        "10",
        "-y",
        outputPath,
      ]);
      ffmpeg.on("close", (code) =>
        code === 0 ? resolve(true) : reject(new Error(`FFmpeg error`)),
      );
      ffmpeg.on("error", reject);
    });
  }
  
  async function handler(m, { sock }) {
    const text = m.text?.trim();
    if (!text)
      return m.reply(
        `🚀 *ᴇʟᴏɴ ᴍᴜsᴋ ᴛᴛs*\n\n> Istemal karein: \`${m.prefix}ttselon <text>\``,
      );
  
    m.react("🚀");
  
    try {
      const res = await axios.get(
        `https://api.emiliabot.my.id/tools/text-to-speech?text=${encodeURIComponent(text)}`,
        { timeout: 60000 },
      );
      const voice = res.data?.result?.find((v) => v.elon_musk && !v.error);
      if (!voice) {
        m.react("❌");
        return m.reply(`❌ Elon awaz error. Koshish karein TTS doosra.`);
      }
  
      const tempDir = path.join(process.cwd(), "temp");
      if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });
  
      const wavPath = path.join(tempDir, `tts_${Date.now()}.wav`);
      const opusPath = path.join(tempDir, `tts_${Date.now()}.ogg`);
  
      const audioRes = await axios.get(voice.elon_musk, {
        responseType: "arraybuffer",
      });
      fs.writeFileSync(wavPath, Buffer.from(audioRes.data));
      await convertToOpus(wavPath, opusPath);
  
      await sock.sendMessage(
        m.chat,
        {
          audio: fs.readFileSync(opusPath),
          mimetype: "audio/ogg; codecs=opus",
          ptt: true,
          contextInfo: saluranCtx(),
        },
        { quoted: m },
      );
  
      fs.unlinkSync(wavPath);
      fs.unlinkSync(opusPath);
      m.react("✅");
    } catch (err) {
      m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
