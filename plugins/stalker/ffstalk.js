// cr: Abdul MD
// stalker/ffstalk — ek file: metadata + code feature (gabungan se engine3/plugins/stalker/ffstalk.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "ffstalk",
  "command": [
    "ffstalk",
    "freefireid",
    "stalkff",
    "ff"
  ],
  "category": "stalker",
  "desc": "dekhein Info Complete Account Free Fire ki bunyad par ID.",
  "usage": ".ffstalk <id>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/stalker").split('\\').join('/')
module.exports = __hm.plugin("stalker/ffstalk", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ffstalk.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
    name: "ffstalk",
    alias: ["freefireid", "stalkff", "ff"],
    category: "stalker",
    description: "dekhein maloomat Complete Account Free Fire ki bunyad par ID.",
    usage: ".ffstalk <id>",
    example: ".ffstalk 470699855",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const uid = m.text?.trim() || m.args[0];
  
    if (!uid) {
      return m.reply("❌ *Waduh, ID Free Fire- abhi nahi entered!*\n\nAapko zaroori hai mengetikkan UID Player Free Fire jo chahte hain mein-stalk. \n\nExample: `.ffstalk 470699855`");
    }
  
    await m.react("🕕");
  
    try {
      const res = await axios.get(`https://api.nexray.eu.cc/stalker/freefire?uid=${uid}`, {
        timeout: 30000,
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
        }
      });
      
      const data = res.data;
  
      if (!data.status || !data.result) {
        await m.react("❌");
        return m.reply(`⚠️ *Talash Nakaam!*\n\nID *${uid}* nahi mila ya API ho raha bermasalah. Make sure karein ID jo aap daalein ho chuka sahi ya.`);
      }
  
      const r = data.result;
      
      let caption = `🔥 *FREE FIRE STALK - PROFILE INFO* 🔥\n\n`;
      caption += `Salam! Ye wo nateeja talash Profile ke liye UID *${r.uid}*:\n\n`;
      
      caption += `👤 *INFO BASIC*\n`;
      caption += `  - Naam: *${r.name || "-"}*\n`;
      caption += `  - Level: ${r.level || "-"} (EXP: ${r.exp || "-"})\n`;
      caption += `  - Region: ${r.region || "-"}\n`;
      caption += `  - Likes: ${r.likes || "-"} ❤️\n`;
      caption += `  - Credit Score: ${r.credit_score || "-"}\n`;
      caption += `  - Bio: ${r.signature || "-"}\n\n`;
      
      caption += `🏆 *RANKING & ACTIVITY*\n`;
      caption += `  - BR Rank Point: ${r.br_rank_point || "-"} (Max: ${r.br_max_rank || "-"})\n`;
      caption += `  - CS Rank Point: ${r.cs_rank_point || "-"} (Max: ${r.cs_max_rank || "-"})\n`;
      caption += `  - Season ID: ${r.season_id || "-"}\n`;
      caption += ` - Account Banaya gaya: ${r.created_at || "-"}\n`;
      caption += ` - Aakhri Login: ${r.last_login || "-"}\n\n`;
      
      caption += `🛡️ *GUILD INFO*\n`;
      caption += `  - Naam Guild: ${r.guild_name && r.guild_name !== "None" ? r.guild_name : "Maujood nahi hai guild"}\n`;
      if (r.guild_name && r.guild_name !== "None") {
        caption += `  - Level Guild: ${r.guild_level || "-"}\n`;
        caption += `  - Member: ${r.guild_member || "-"}/${r.guild_capacity || "-"}\n`;
        caption += ` - Leader Guild: ${r.guild_leader_name || "-"} (UID: ${r.guild_leader_uid || "-"})\n`;
      }
      caption += `\n`;
      
      caption += `🐾 *PET INFO*\n`;
      caption += `  - Pet Level: ${r.pet_level || "-"}\n`;
      caption += `  - Pet EXP: ${r.pet_exp || "-"}\n\n`;
      
      caption += `🔧 *BAQI*\n`;
      caption += ` - Language: ${r.language ? r.language.replace("Language_", "") : "-"}\n`;
      caption += `  - Mode Favorit: ${r.mode_prefer ? r.mode_prefer.replace("ModePrefer_", "") : "-"}\n\n`;
  
      caption += `Awesome bohot na profilnya? Share karein ke temanmu chalein! 🚀`;
  
      const isValidUrl = r.banner_image && (r.banner_image.startsWith("http://") || r.banner_image.startsWith("https://"));
  
      if (isValidUrl) {
        await sock.sendMessage(m.chat, {
          image: { url: r.banner_image },
          caption: caption
        }, { quoted: m });
      } else {
        await m.reply(caption);
      }
  
      await m.react("✅");
  
    } catch (error) { globalThis.__haimiyaCatch?.(error);
      console.error("[FFStalk]", error.message);
      await m.react("☢");
      m.reply("😔 *Occurred Issue mein System hum.* \n\nSystem Failed interesting data se server Free Fire. Meherbani kar ke try karein kuch waqt dobara ya.");
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
