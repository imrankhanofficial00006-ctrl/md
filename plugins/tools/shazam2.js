// cr: Abdul MD
// tools/shazam2 — ek file: metadata + code feature (gabungan se engine8/plugins/tools/shazam2.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "shazam2",
  "command": [
    "shazam2",
    "shz",
    "shazamcloud",
    "kenallagu"
  ],
  "category": "tools",
  "desc": "Kenali Music se audio/video, search karein Music, aur dekhein detail + Lyrics (Shazam)",
  "usage": ".shazam2 (reply audio) | .shazam2 search <judul> | .shazam2 track <id>",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/shazam2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/shazam2.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  /**
   * Shazam (api-cloud.my.id)
   *  .shazam2 → reply audio/video/VN: kenali Song (recognize)
 * .shazam2 <offset> <detik> → set karein start karein & lamba sampel (default 0 & 12)
 * .shazam2 search <judul> → search karein Song (search)
 * .shazam2 track <id> → detail Song + Lyrics (track)
 */
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  const { uploadImage } = require("../../lib/ext/src/lib/haimiya-uploader.e8.js");
  const { saluranCtx } = require("../../lib/ext/src/lib/haimiya-context.e8.js");
  
  const pluginConfig = {
    name: "shazam2",
    alias: ["shz", "shazamcloud", "kenallagu"],
    category: "tools",
    description: "Kenali gana se audio/video, talash karein gana, aur dekhein detail + Lyrics (Shazam)",
    usage: ".shazam2 (reply audio) | .shazam2 talash <unwan> | .shazam2 track <id>",
    example: ".shazam2 search nina feast",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 15,
    energi: 1,
    isEnabled: true,
  };
  
  const API = "https://api-cloud.my.id/tools/shazam";
  const MAX_LYRICS = 3000;
  const MAX_BYTES = 30 * 1024 * 1024;
  const MEDIA_TYPES = /audio|video|ptt|document/i;
  
  const clean = (v) => String(v ?? "").replace(/\s+/g, " ").trim();
  const show = (v) => clean(v) || "-";
  
  async function callApi(params) {
    const url = new URL(API);
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));
  
    const res = await fetch(url, {
      headers: { Accept: "application/json", "User-Agent": "Mozilla/5.0" },
      signal: AbortSignal.timeout(90000),
    });
  
    let data = null;
    try {
      data = await res.json();
    } catch {}
  
    if (!res.ok || !data || data.status === false) {
      const msg = data?.message || data?.error || `HTTP ${res.status}`;
      const err = new Error(String(msg));
      err.notFound = res.status === 404 || /not found|tidak ditemukan|no match/i.test(String(msg));
      throw err;
    }
    const result = data.result ?? null;
    if (Array.isArray(result) && data.total != null) result.total = data.total;
    return result;
  }
  
  // "spotify:talash:Unwan%20Artis" nahi hai link jo sakta hai opened → tabdeel karein ke https
  function spotifyLink(uri) {
    const v = clean(uri);
    if (!v) return null;
    if (/^https?:\/\//i.test(v)) return v;
    const m = v.match(/^spotify:search:(.+)$/i);
    if (m) return `https://open.spotify.com/search/${m[1]}`;
    const t = v.match(/^spotify:track:(.+)$/i);
    if (t) return `https://open.spotify.com/track/${t[1]}`;
    return null;
  }
  
  // Link Apple se API sakta hai berupa "intent://...#Intent;scheme=http;...;end" (Version Android)
  // jo nahi sakta hai opened ke taur par Button URL → tabdeel karein ke https, buang fragment & parameter
  // pelacakan (mttn*, itscg, itsct, app, wagera), sisakan `i` (ID gana).
  function cleanAppleUrl(u) {
    const raw = clean(u);
    if (!raw) return null;
    try {
      const url = new URL(raw.replace(/^intent:\/\//i, "https://"));
      const i = url.searchParams.get("i");
      url.search = i ? `?i=${i}` : "";
      url.hash = "";
      return url.toString();
    } catch {
      return /^https?:\/\//i.test(raw) ? raw : null;
    }
  }
  
  function trackText(r) {
    const lines = [
      `🎵 *${show(r.title)}*`,
      `> 👤 ${show(r.artist)}`,
      ``,
      `💿 Album   : ${show(r.album)}`,
      `🏷️ Label   : ${show(r.label)}`,
      `📅 Rilis   : ${show(r.release_year)}`,
      `🎼 Genre   : ${show(r.genres)}`,
      `🆔 ID      : ${show(r.id)}`,
      `📝 Lyrics : ${r.has_lyrics ? "Available" : "Maujood nahi hai"}`,
    ];
    return lines.join("\n");
  }
  
  function buttonsFor(r) {
    const out = [];
    const add = (text, url) =>
      url && out.push({ name: "cta_url", buttonParamsJson: JSON.stringify({ display_text: text, url }) });
    add("🔎 Shazam", r.share_url);
    add("🍎 Apple Music", cleanAppleUrl(r.apple_music_url));
    add("🎧 Spotify", spotifyLink(r.spotify_url));
    return out;
  }
  
  async function sendTrack(m, sock, r, footer) {
    const content = {
      caption: trackText(r),
      footer,
      contextInfo: saluranCtx(),
    };
    const buttons = buttonsFor(r);
    if (buttons.length) content.interactiveButtons = buttons;
  
    if (r.cover) {
      await sock.sendMessage(m.chat, { image: { url: r.cover }, ...content }, { quoted: m });
    } else {
      content.text = content.caption;
      delete content.caption;
      await sock.sendMessage(m.chat, content, { quoted: m });
    }
  
    if (r.has_lyrics && r.lyrics) {
      let lyrics = String(r.lyrics).trim();
      if (lyrics.length > MAX_LYRICS) lyrics = lyrics.slice(0, MAX_LYRICS).trimEnd() + "\n…";
      await m.reply(`📝 *ʟɪʀɪᴋ* — ${show(r.title)}\n\n${lyrics}`);
    }
  }
  
  function findMedia(m) {
    const candidates = [m, m.quoted].filter(Boolean);
    for (const c of candidates) {
      const type = String(c.type || c.mtype || "");
      if (MEDIA_TYPES.test(type) || (c.isMedia && !/image|sticker/i.test(type))) return c;
    }
    return null;
  }
  
  async function doRecognize(m, sock, args) {
    const target = findMedia(m);
    if (!target) {
      return m.reply(
        `🎵 *sʜᴀᴢᴀᴍ*\n\n` +
          `> Reply audio / video / awaz note ke sath \`${m.prefix}${m.command}\`\n\n` +
          `*Opsi:*\n` +
          `> \`${m.prefix}${m.command} <shuru karein> <second>\` — example \`${m.prefix}${m.command} 10 15\`\n` +
          `> \`${m.prefix}${m.command} talash <unwan>\` — talash karein gana\n` +
          `> \`${m.prefix}${m.command} track <id>\` — detail + Lyrics`,
      );
    }
  
    const offset = Math.max(0, parseInt(args[0]) || 0);
    const seconds = Math.min(30, Math.max(3, parseInt(args[1]) || 12));
  
    await m.react("🕕");
  
    const buffer = await target.download();
    if (!buffer?.length) {
      await m.react("❌");
      return m.reply("❌ Nakaam download kar raha media, koshish karein bhejein repeat audionya.");
    }
    if (buffer.length > MAX_BYTES) {
      await m.react("❌");
      return m.reply(`❌ File bohot bada hai (Max ${MAX_BYTES / 1024 / 1024} MB).`);
    }
  
    const ext = /video/i.test(String(target.type)) ? "mp4" : "mp3";
    const url = await uploadImage(buffer, `shazam.${ext}`);
  
    let result;
    try {
      result = await callApi({ action: "recognize", url, offset, seconds });
    } catch (e) {
      await m.react("❌");
      if (e.notFound) {
        return m.reply(
          `❌ *ʟᴀɢᴜ ᴛɪᴅᴀᴋ ᴅɪᴋᴇɴᴀʟɪ*\n\n` +
            `> Koshish karein part doosra jo musiknya zyada clear:\n` +
            `> \`${m.prefix}${m.command} 20 15\` (shuru karein second 20, 15 second)`,
        );
      }
      throw e;
    }
    if (!result) {
      await m.react("❌");
      return m.reply("❌ Gana nahi recognized.");
    }
  
    await sendTrack(m, sock, result, `Shazam • sampel ${seconds}s se second ${offset}`);
    await m.react("✅");
  }
  
  async function doSearch(m, sock, query) {
    if (!query) {
      return m.reply(`❌ Daalein unwan gana.\n\n> Misaal: \`${m.prefix}${m.command} talash nina feast\``);
    }
    await m.react("🕕");
  
    // naam parameter talash nahi terdokumentasi → bhejein kuch alias General
    const result = await callApi({ action: "search", q: query, query, text: query });
    const list = Array.isArray(result) ? result : result?.result || [];
  
    if (!list.length) {
      await m.react("❌");
      return m.reply(`❌ Koi nateeja nahi mila ke liye *${clean(query)}*.`);
    }
  
    const items = list.slice(0, 10);
    const lines = items.map((t, i) => {
      const dur = t.duration_formatted ? ` · ${t.duration_formatted}` : "";
      const year = t.release_date ? ` · ${String(t.release_date).slice(0, 4)}` : "";
      const genre = t.genre ? ` · ${clean(t.genre)}` : "";
      // shazam_id sakta hai null (gana sirf maujood hai mein Apple Music) → dikhayein link- sirf
      const id = t.shazam_id ? `🆔 \`${t.shazam_id}\`` : "🆔 -";
      const link = t.apple_music_url ? `\n> 🍎 ${t.apple_music_url}` : "";
      return (
        `*${i + 1}. ${show(t.title)}*\n` +
        `> 👤 ${show(t.artist)}\n` +
        `> 💿 ${show(t.album)}${year}${dur}${genre}\n` +
        `> ${id}${link}`
      );
    });
  
    const hasId = items.some((t) => t.shazam_id);
    const text =
      `🔍 *ʜᴀsɪʟ ᴘᴇɴᴄᴀʀɪᴀɴ* — ${clean(query)}\n\n` +
      lines.join("\n\n") +
      (hasId ? `\n\n> Detail + Lyrics: \`${m.prefix}${m.command} track <id>\`` : "");
    const footer = `Shazam • ${items.length} se ${result?.total ?? list.length} Result`;
  
    const cover = items[0]?.cover;
    const payload = cover
      ? { image: { url: cover }, caption: text, footer, contextInfo: saluranCtx() }
      : { text, footer, contextInfo: saluranCtx() };
    await sock.sendMessage(m.chat, payload, { quoted: m });
  
    await m.react("✅");
  }
  
  async function doTrack(m, sock, id) {
    if (!/^\d+$/.test(id || "")) {
      return m.reply(`❌ Daalein ID Shazam (number).\n\n> Misaal: \`${m.prefix}${m.command} track 40333609\``);
    }
    await m.react("🕕");
  
    const result = await callApi({ action: "track", id, shazam_id: id, track_id: id });
    if (!result) {
      await m.react("❌");
      return m.reply("❌ Gana nahi mila.");
    }
  
    await sendTrack(m, sock, result, "Shazam • detail Song");
    await m.react("✅");
  }
  
  async function handler(m, { sock }) {
    try {
      const parts = clean(m.text).split(" ").filter(Boolean);
      const sub = (parts[0] || "").toLowerCase();
      const rest = parts.slice(1);
  
      if (["search", "search karein", "s"].includes(sub)) return await doSearch(m, sock, rest.join(" "));
      if (["track", "detail", "info", "lirik"].includes(sub)) return await doTrack(m, sock, rest[0]);
  
      // number sirf → offset/second; text normal baghair media → anggap talash
      const numeric = parts.every((p) => /^\d+$/.test(p));
      if (parts.length && !numeric && !findMedia(m)) return await doSearch(m, sock, parts.join(" "));
  
      return await doRecognize(m, sock, parts);
    } catch (error) {
      console.error("[shazam2]", error);
      await m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
