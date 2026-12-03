// cr: Abdul MD
import { wrapPlugin } from '../../lib/engine/plugins.js'
import axios from "axios";

const pluginConfig = {
  name: "topanime",
  alias: [],
  category: "anime",
  description: "Dekh raha hai list Character anime / waifu terpopuler",
  usage: ".topanime",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 1,
  isEnabled: true,
};

async function run(m, { sock }) {
  await m.react("🕕");
  
  try {
    const response = await axios.get("https://my.izuka-api.xyz/api/anime/top-anime");
    const data = response.data;
    
    if (!data.status || !data.result || !data.result.result) {
      await m.react("❌");
      return m.reply(`Sorry, System nakaam fetch kar raha hai list Top Anime.`);
    }

    const list = data.result.result;
    
    let txt = `🏆 *TOP ANIME CHARACTERS (WAIFU LIST)* 🏆\n\n`;
    txt += `Neeche diye gaye hai list Character terpopuler aur sab se loved waqt ye:\n\n`;
    
    const maxItems = Math.min(list.length, 10);
    
    for (let i = 0; i < maxItems; i++) {
      const char = list[i];
      txt += `*${char.rank} - ${char.name}*\n`;
      txt += `- *Japan:* ${char.japanese}\n`;
      txt += `- *Anime:* ${char.anime}\n`;
      txt += `- *Favorit:* ${char.favorites} | *Votes:* ${char.votes}\n\n`;
    }
    
    txt += `_Menampilkan ${maxItems} Character Top._`;
    
    await m.react("✅");
    
    if (list.length > 0 && list[0].image) {
      await sock.sendMessage(m.chat, { image: { url: list[0].image }, caption: txt }, { quoted: m });
    } else {
      await m.reply(txt);
    }
    
  } catch (error) {
    console.error("[TOPANIME Plugin Error]", error);
    await m.react("❌");
    m.reply(`Sorry, koi error aa gaya hai waqt contacting server. Meherbani kar ke dobara koshish karein.`);
  }
}

const handler = wrapPlugin(pluginConfig, (m, ctx) => run(m, { ...ctx, conn: ctx.sock, usedPrefix: ctx.prefix, args: m.args || [] }))

handler.limit = true

export default handler
