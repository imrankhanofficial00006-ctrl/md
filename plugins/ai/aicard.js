// cr: Abdul MD
// ai/aicard — ek file: metadata + code feature (gabungan se engine8/plugins/ai/aicard.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "aicard",
  "command": [
    "aicard",
    "aiportfolio",
    "a2ui",
    "cardai"
  ],
  "category": "ai",
  "desc": "Banayein Card interaktif (a2ui widget) automatic use karein Gemini AI se Description singkat",
  "usage": ".aicard <deskripsi diri/topik>\n(sakta reply/send karein Image ke liye Profile Photo)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 15,
  "energi": 3,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/aicard", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/aicard.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { downloadMediaMessage } = require("@whiskeysockets/baileys");
  const config = __hmDef(require("../../lib/ext/config.e8.js"));
  const { uploadImage } = require("../../lib/ext/src/lib/haimiya-uploader.e8.js");
  const { A2UI, sendA2UIWidget } = require("../../lib/ext/src/lib/haimiya-ui.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  
  const pluginConfig = {
    name: "aicard",
    alias: ["aiportfolio", "a2ui", "cardai"],
    category: "ai",
    description: "Banayein Card interaktif (a2ui widget) automatic istemal karein Gemini AI se tafseel singkat",
    usage: ".aicard <deskripsi diri/topik>\n(sakta reply/send karein Image ke liye Profile Photo)",
    example: ".aicard Panda raksasa pecinta bambu aur sleep afternoon",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 15,
    energi: 3,
    isEnabled: true,
  };
  
  const DEFAULT_IMAGE_URL = "https://files.catbox.moe/ms64an.jpeg";
  
  const API_BASE = "https://api.theresav.eu/api/ai/gemini";
  const API_KEY = "TayRooAPIkey";
  
  async function askGemini(message) {
    const url = new URL(API_BASE);
    url.searchParams.set("prompt", message);
  
    const res = await fetch(url.toString(), {
      method: "GET",
      headers: { "x-apikey": API_KEY },
    });
  
    if (!res.ok) {
      throw new Error(`Gemini API error: ${res.status} ${res.statusText}`);
    }
  
    const data = await res.json();
    return data.result ?? data.message ?? data.text ?? "";
  }
  
  function extractJson(text) {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start === -1 || end === -1 || end < start) return null;
    try {
      return JSON.parse(text.slice(start, end + 1));
    } catch {
      return null;
    }
  }
  
  async function generateCardContent(topic) {
    const fallback = {
      title: topic.length > 40 ? topic.slice(0, 40) + "..." : topic,
      tagline: topic,
      aboutTitle: "Ke bare mein",
      aboutContent: topic,
      skillsText: "Info: " + topic,
      projects: [
        { title: "Highlight 1", description: topic },
        { title: "Highlight 2", description: topic },
        { title: "Highlight 3", description: topic },
      ],
      footerText: "Created automatic",
    };
  
    try {
      const prompt =
        `Aap hai generator Content Card Profile interaktif ke liye WhatsApp bot. ` +
        `Ki bunyad par topik/tafseel neeche diye gaye, banayein Content Card mein Language Indonesia ` +
        `jo chill, singkat, aur interesting. Reply karein Sirf ke sath ek object JSON valid, ` +
        `Baghair markdown code fence, Baghair text doosra bahar object JSON, ke sath structure ` +
        `exact jaise ye:\n\n` +
        `{\n` +
        ` "title": "unwan bunyadi Card, Max 6 Word",\n` +
        ` "tagline": "ek Sentence tafseel singkat, Max 20 Word",\n` +
        ` "aboutTitle": "unwan section (Example: Ke bare mein Main)",\n` +
        ` "aboutContent": "Paragraph ke bare mein topik ye, Max 40 Word",\n` +
        ` "skillsText": "list 4-6 Skill/Feature khas dipisah Sign • mein ek Row",\n` +
        `  "projects": [\n` +
        ` { "title": "unwan highlight 1, Max 4 Word", "description": "tafseel singkat, Max 20 Word" },\n` +
        ` { "title": "unwan highlight 2, Max 4 Word", "description": "tafseel singkat, Max 20 Word" },\n` +
        ` { "title": "unwan highlight 3, Max 4 Word", "description": "tafseel singkat, Max 20 Word" }\n` +
        `  ],\n` +
        ` "footerText": "ek Row status/info penutup, Max 15 Word"\n` +
        `}\n\n` +
        `Topik: ${topic}`;
  
      const rawText = await askGemini(prompt);
      if (!rawText) return fallback;
  
      const parsed = extractJson(rawText);
      if (!parsed?.title || !Array.isArray(parsed?.projects)) return fallback;
  
      return {
        title: parsed.title || fallback.title,
        tagline: parsed.tagline || fallback.tagline,
        aboutTitle: parsed.aboutTitle || fallback.aboutTitle,
        aboutContent: parsed.aboutContent || fallback.aboutContent,
        skillsText: parsed.skillsText || fallback.skillsText,
        projects: (parsed.projects.length ? parsed.projects : fallback.projects).slice(0, 3),
        footerText: parsed.footerText || fallback.footerText,
      };
    } catch (e) {
      return fallback;
    }
  }
  
  function buildWidget(content, imageUrl) {
    const ui = new A2UI();
  
    const header = ui.text(content.title, { variant: "h1" });
    const profileImage = ui.image(imageUrl, { variant: "header", fit: "none" });
    const profileText = ui.text(content.tagline, { variant: "body" });
    const profileSection = ui.column([profileImage, profileText]);
  
    const aboutTitle = ui.text(content.aboutTitle, { variant: "h2" });
    const aboutContent = ui.text(content.aboutContent, { variant: "body" });
    const aboutSection = ui.column([aboutTitle, aboutContent]);
  
    const skills = ui.text(content.skillsText, { variant: "caption" });
  
    const projectsTitle = ui.text("Highlight", { variant: "h2" });
    const projectIds = content.projects.map((proj) => {
      const title = ui.text(proj.title, { variant: "h3" });
      const desc = ui.text(proj.description, { variant: "body" });
      const body = ui.column([title, desc]);
      return ui.card(body);
    });
    const projectsSection = ui.column([projectsTitle, ...projectIds]);
  
    const contact = ui.text(content.footerText, { variant: "caption" });
  
    ui.root([header, profileSection, aboutSection, skills, projectsSection, contact]);
  
    return ui;
  }
  
  async function handler(m, { sock }) {
    const topic = m.args.join(" ");
    if (!topic) {
      return m.reply(
        `🪄 *AI Card*\n\n` +
          `> Banayein Card interaktif automatic istemal karein AI\n\n` +
          `*PENGGUNAAN:*\n` +
          `> *${m.prefix}aicard <tafseel diri/topik>*\n` +
          `> Sakta hai reply/bhejein tasveer banayein istemal hota hai ke taur par Profile Photo Card\n\n` +
          `*CONTOH:*\n` +
          `> *${m.prefix}aicard Panda raksasa pecinta bambu aur sleep afternoon*`
      );
    }
  
    await m.react("🕕");
  
    try {
      
      let imageUrl = DEFAULT_IMAGE_URL;
      let imageMsg = null;
      if (m.quoted?.message?.imageMessage) imageMsg = { key: m.quoted.key, message: m.quoted.message };
      else if (m.message?.imageMessage) imageMsg = { key: m.key, message: m.message };
  
      if (imageMsg) {
        try {
          const buffer = await downloadMediaMessage(imageMsg, "buffer", {});
          const uploadedPath = await uploadImage(buffer, "aicard.jpg");
          if (uploadedPath) imageUrl = uploadedPath;
        } catch {
          
        }
      }
  
      const content = await generateCardContent(topic);
      const ui = buildWidget(content, imageUrl);
  
      const bodyLines = [content.title];
      if (content.tagline && content.tagline.trim() !== content.title.trim()) {
        bodyLines.push(content.tagline);
      }
  
      await sendA2UIWidget(sock, m.chat, {
        a2ui: ui,
        bodyText: bodyLines.join("\n"),
        footer: `• ${config.botName || "AI Card"}`,
        buttons: [
          {
            params: {
              display_text: "Visit",
              url: config.store?.website || "https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d",
              merchant_url: config.store?.website || "https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d",
            },
          },
          {
            params: {
              display_text: "Channel",
              url: config.channel?.link || "https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d",
              merchant_url: config.channel?.link || "https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d",
            },
          },
        ],
        expiration: 7776000,
      });
  
      await m.react("✅");
    } catch (e) {
      console.error(e);
      await m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
