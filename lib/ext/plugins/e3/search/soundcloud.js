// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const { load } = require("cheerio");
const fetch = __hmDef(require("node-fetch"));

const pluginConfig = {
  name: "soundcloud",
  alias: ["scsearch", "scs"],
  category: "search",
  description: "Talash karein gana di SoundCloud",
  usage: ".soundcloud unwan",
  example: ".soundcloud Only We Know",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 1,
  isEnabled: true,
};

async function scSearch(q) {
  const url = "https://m.soundcloud.com/search?q=" + encodeURIComponent(q);
  const res = await fetch(url, {
    headers: {
      "user-agent": "Mozilla/5.0",
    },
  });
  const html = await res.text();
  const $ = load(html);
  const jsonText = $("#__NEXT_DATA__").text();
  if (!jsonText) return [];
  const json = JSON.parse(jsonText);

  const tracks = json.props.pageProps.initialStoreState.entities.tracks;
  if (!tracks) return [];

  const result = Object.values(tracks)
    .filter((v) => v && v.data && v.data.title)
    .map((v) => {
      const d = v.data;
      return {
        id: d.id || "-",
        title: d.title || "-",
        url: d.permalink_url || "-",
        user_id: d.user_id || "-",
        artwork: d.artwork_url || null,
        duration: d.duration || "-",
        plays: d.playback_count || "-",
        likes: d.likes_count || "-",
        comments: d.comment_count || "-",
        reposts: d.reposts_count || "-",
        created_at: d.created_at || "-",
      };
    });

  return result;
}

async function handler(m, { args, sock }) {
  if (!args[0]) {
    let txt = `🎵 *SOUNDCLOUD Talash* 🎵\n\n`;
    txt += `Salam bhai! Chahte hain talash karein gana kya din ye?\n\n`;
    txt += `*Method Istemal karein:*\n`;
    txt += `👉 \`${m.prefix}soundcloud <unwan gana>\`\n\n`;
    txt += `*Contoh:*\n`;
    txt += `\`${m.prefix}soundcloud Only We Know\``;
    return m.reply(txt);
  }

  await m.react("🕕");

  try {
    const data = await scSearch(args.join(" "));
    if (!data.length) {
      return m.reply(`❌ Aduh bhai, lagunya nahi mila ye! Koshish karein talash karein ke sath unwan jo farq ya. 😭`);
    }
    let thumb = data.find((v) => v.artwork)?.artwork || null;
    let txt = `🎧 *Nateeja Talash SOUNDCLOUD* 🎧\n\n`;
    let contentTxt = "";
    const limit = Math.min(data.length, 5);
    for (let i = 0; i < limit; i++) {
      contentTxt += `🎵 *Title :* ${data[i].title}\n`;
      contentTxt += `🔗 *Url :* ${data[i].url}\n`;
      contentTxt += `👁️ *Views :* ${data[i].plays}\n`;
      contentTxt += `❤️ *Likes :* ${data[i].likes}\n`;
      contentTxt += `💬 *Comments :* ${data[i].comments}\n`;
      contentTxt += `🔁 *Reposts :* ${data[i].reposts}`;
      if (i < limit - 1) contentTxt += `\n\n`;
    }
    txt += contentTxt.trim().split("\n").map(line => line.trim() ? `${line}` : ``).join("\n");
    txt += `\n\n`;
    txt += `Agar chahte hain download lagunya, use feature \`${m.prefix}playsc\` sirf bhai! 😉`;
    if (thumb) {
      await sock.sendMedia(m.chat, thumb, txt.trim(), m, { type: "image" });
    } else {
      await m.reply(txt.trim());
    }
    await m.react("✅");
  } catch (e) {
    m.reply(`❌ Sorry bhai, koi error aa gaya hai System!\nError: ${e.message}`);
  }
}



Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
Object.defineProperty(__hmExports, "scSearch", { enumerable: true, get: () => scSearch });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
