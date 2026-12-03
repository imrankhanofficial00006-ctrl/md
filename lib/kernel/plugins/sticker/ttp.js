// cr: Abdul MD
// ───────── ttp ─────────
// Dipecah se plugins/sticker/maker.js (pehle digabung ke sath feature doosra mein ek file)

import axios from 'axios'
import { config, wrapPlugin, oneCommand } from '../../lib/engine/plugins.js'

const _ttp = (() => {
const pluginConfig = {
  name: "ttp",
  alias: [],
  category: "maker",
  description: "Bana raha Sticker awesome se text",
  usage: ".ttp <text>",
  example: ".ttp Hai Khoobsurat",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 1,
  isEnabled: true,
};

async function handler(m, { sock }) {
  const text = m.args.join(" ") || m.text?.trim();

  if (!text) {
    return m.reply("❌ *Waduh, teksnya kahan ye?*\n\nAapko zaroori hai entering Text jo chahte hain banaya gaya Sticker.\n\nExample: `.ttp Hai Khoobsurat`");
  }

  await m.react("🕕");

  try {
    const apiUrl = `https://api.nexray.eu.cc/maker/ttp?text=${encodeURIComponent(text)}`;

    const res = await axios.get(apiUrl, {
      responseType: "arraybuffer",
      timeout: 30000
    });

    const imageBuffer = Buffer.from(res.data);

    await sock.sendImageAsSticker(m.chat, imageBuffer, m, {
      packname: config.sticker.packname,
      author: config.sticker.author,
    });

    await m.react("✅");
  } catch (err) {
    console.error("[TTP Maker]", err.message);
    await m.react("☢");
    m.reply("😔 *Occurred Issue mein System hum.* \n\nSystem Failed contacting server Creator Sticker. Meherbani kar ke try karein kuch waqt dobara ya.");
  }
}

const __plugin = wrapPlugin(pluginConfig, handler)

  return __plugin
})()

_ttp.tags = ['sticker']   // category menu (pehle se mergePlugins)

// ek command = naam file
_ttp.limit = true
export default oneCommand(_ttp, 'ttp')
