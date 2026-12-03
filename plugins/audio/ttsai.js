// cr: Abdul MD
// tts/ttsai — ek file: metadata + code feature (gabungan se engine7/plugins/tts/ttsai.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "ttsvoice",
  "command": [
    "ttsvoice"
  ],
  "category": "audio",
  "desc": "Abdul MD Feature",
  "usage": "",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tts").split('\\').join('/')
module.exports = __hm.plugin("tts/ttsai", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ttsai.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const fetch = __hmDef(require("node-fetch"));
  const { "exec": execCallback } = require("child_process");
  const { writeFileSync, unlinkSync, readFileSync } = require("fs");
  const { promisify } = require("util");
  
  const exec = promisify(execCallback)
  
  const AvailableVoices = {
    nahida: 'nahida',
    nami: 'nami',
    ana: 'ana',
    optimus: 'optimus_prime',
    goku: 'goku',
    elon: 'elon_musk',
    mickey: 'mickey_mouse',
    kendrick: 'kendrick_lamar',
    eminem: 'eminem'
  }
  
  const pluginConfig = {
    name: "ttsvoice",
    alias: [],
    category: "audio",
    description: "Abdul MD Feature",
    usage: "",
    example: "",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock, text, prefix, command }) {
      const conn = sock;
      const usedPrefix = prefix || m.prefix || ".";
    let [model, ...rest] = text.split(" ")
    let message = rest.join(" ")
  
    if (!model || !message)
      return m.reply(
  `🗣️ *Istemal ka tareeqa:*
  ${usedPrefix + command} <model> <text>
  
  📌 *List awaz:*
  ${Object.keys(AvailableVoices).join(", ")}
  
  Misaal:
  ${usedPrefix + command} nahida Salam hilman`
      )
  
    model = model.toLowerCase()
  
    if (!AvailableVoices[model])
      return m.reply(
  `❌ Model nahi mila!
  
  📌 *List model:* 
  ${Object.keys(AvailableVoices).join(", ")}`)
    
    await m.reply(`🎤 Bana raha awaz *${model}* ...`)
  
    try {
      let api = `https://api-faa.my.id/faa/tts-legkap?text=${encodeURIComponent(message)}`
      let res = await fetch(api)
      let json = await res.json()
  
      if (!json?.result) throw 'Failed lein list Voice.'
  
      // FIX: trim & case-insensitive
      let selected = json.result.find(v => 
        String(v.model).trim().toLowerCase() === AvailableVoices[model].toLowerCase()
        && v.url
      )
  
      if (!selected)
        return m.reply(`❌ Awaz *${model}* nahi Available.`)
  
      let audioRes = await fetch(selected.url)
      let wav = Buffer.from(await audioRes.arrayBuffer())
  
      let input = `./tmp_${model}.wav`
      let output = `./tmp_${model}.opus`
  
      writeFileSync(input, wav)
  
      await exec(`ffmpeg -y -i ${input} -c:a libopus -b:a 64k ${output}`)
  
      let opus = readFileSync(output)
  
      await conn.sendMessage(m.chat, {
        audio: opus,
        mimetype: 'audio/ogg; codecs=opus',
        ptt: true,
        caption: `🎤 *${selected.voice_name || model}*`
      }, { quoted: m })
  
      unlinkSync(input)
      unlinkSync(output)
  
    } catch (e) {
      console.error(e)
      m.reply('❌ Error waqt bana raha awaz TTS.')
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
