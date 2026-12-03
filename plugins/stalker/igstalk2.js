// cr: Abdul MD
// stalker/igstalk2 — ek file: metadata + code feature (gabungan se engine8/plugins/stalker/igstalk2.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "igstalk2",
  "command": [
    "igstalk2",
    "instagramstalk2",
    "stalkig2",
    "stalkinstagram2"
  ],
  "category": "stalker",
  "desc": "Stalk Profile Instagram ke sath Card Profile (centang verified) aur Photo story - Version 2",
  "usage": ".igstalk2 <username>",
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
module.exports = __hm.plugin("stalker/igstalk2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/igstalk2.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const HaimiyaBuilder = __hmDef(require("../../lib/MessageBuilder.js"));
  const { AIRich } = HaimiyaBuilder;
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  const { f } = require("../../lib/ext/src/lib/haimiya-http.e8.js");
  
  const pluginConfig = {
    name: "igstalk2",
    alias: ["instagramstalk2", "stalkig2", "stalkinstagram2"],
    category: "stalker",
    description: "Stalk Profile Instagram ke sath Card Profile (centang verified) aur Photo story - Version 2",
    usage: ".igstalk2 <username>",
    example: ".igstalk2 @qwerty276_",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true,
  };
  
  const MAX_PHOTOS = 6;
  const API = "https://api-cloud.my.id/stalk/instagram";
  
  const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
  const fmt = (n) => compact.format(Number(n) || 0);
  const full = (n) => (Number(n) || 0).toLocaleString("id-ID");
  
  function cut(text, max) {
    const t = String(text || "").replace(/\s+/g, " ").trim();
    return t.length > max ? t.slice(0, max - 3).trimEnd() + "..." : t;
  }
  
  // Buang Character markdown taake text se user nahi merusak format paigham
  function safe(text) {
    return String(text || "").replace(/[\[\]()<>*_`]/g, " ").replace(/\s+/g, " ").trim();
  }
  
  async function handler(m, { sock }) {
    const input = (m.text || "").trim().split(/\s+/)[0] || "";
    const username = input
      .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
      .replace(/^@+/, "")
      .split(/[/?#]/)[0];
  
    if (!username) {
      return m.reply(
        `📸 *ɪɴsᴛᴀɢʀᴀᴍ sᴛᴀʟᴋ (ᴠ2)*\n\n` +
          `> Example:\n` +
          `\`${m.prefix}${m.command} @qwerty276_\``,
      );
    }
  
    if (!/^[a-zA-Z0-9._]{1,30}$/.test(username)) {
      return m.reply("❌ Username Instagram ghalat hai. Istemal karein Letter, number, dot, ya underscore.");
    }
  
    await m.react("🕕");
  
    try {
      const data = await f(`${API}?username=${encodeURIComponent("@" + username)}`);
      const r = data?.result;
      const p = r?.profile;
  
      if (!data?.status || !p?.username) {
        await m.react("❌");
        return m.reply(`❌ Account *@${username}* nahi mila.`);
      }
  
      const stories = Array.isArray(r.stories) ? r.stories : [];
      // Photo story sirf: story Photo istemal karein url, story video istemal karein thumbnail
      const photos = stories
        .map((s) => (s?.isVideo ? s.thumb : s.url || s.thumb))
        .filter(Boolean)
        .slice(0, MAX_PHOTOS);
      const profileUrl = `https://www.instagram.com/${p.username}`;
  
      const ai = new AIRich(sock);
  
      // 1. Unwan
      ai.setTitle(`Instagram @${p.username}`);
  
      // 2. Card Profile (centang Blue following status verified Account)
      const entity = {
        __typename: "GenAICompactEntityPrimitive",
        title: safe(p.fullName) || p.username,
        subtitle: `@${p.username} • ${fmt(p.followers)} Follower`,
        secondary_subtitle: p.bio ? cut(safe(p.bio), 60) : "Instagram",
        entity_id: String(p.id || p.username),
        entity_url: profileUrl,
        entity_type: "PAGE",
        action_type: "FOLLOW",
        is_verified: !!p.verified,
      };
      if (p.avatar) entity.image = { url: p.avatar, url_fallback: p.avatar };
  
      ai.addSection({
        view_model: {
          primitive: entity,
          __typename: "GenAISingleLayoutViewModel",
        },
      });
  
      // 3. Text aadad-o-shumar
      let info =
        `📸 *Profile Instagram*\n\n` +
        `👥 Follower: *${full(p.followers)}*\n` +
        `➕ Following: *${full(p.following)}*\n` +
        `🖼️ Postingan: *${full(p.posts)}*\n` +
        `🔒 Account: *${p.isPrivate ? "Privat" : "Public"}*`;
      if (r.storyCount) info += `\n📖 Story on: *${full(r.storyCount)}*`;
      if (p.bio && safe(p.bio).length > 1) info += `\n\n> ${safe(cut(p.bio, 200))}`;
      ai.addFOAText(info);
  
      // 4. Photo story (agar maujood hai)
      if (photos.length > 0) ai.addImage(photos, { resolveUrl: true });
  
      ai.addMetadata("Instagram Stalk • By Abdul MD");
  
      await ai.send(m.chat, { quoted: m, bypassDownload: true });
      await m.react("✅");
    } catch (err) {
      console.error("[IGStalk2] Error:", err.message);
      await m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
