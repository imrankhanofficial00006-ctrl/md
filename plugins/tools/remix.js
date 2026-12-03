// cr: Abdul MD
// tools/remix — ek file: metadata + code feature (gabungan se engine8/plugins/tools/remix.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "remix",
  "command": [
    "remix",
    "loadfrom",
    "rebuild",
    "editmsg"
  ],
  "category": "tools",
  "desc": "Round-trip edit — reply Message interaktif (Button/ButtonV2/Carousel/AIRich) Result bot phir rekonstruksi via loadFrom()",
  "usage": ".remix (reply Bot Messages)\n.remix -list\n.remix -add <teks>\n.remix -delete <id>\n.remix -addbutton <teks>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/remix", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/remix.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const HaimiyaBuilder = __hmDef(require("../../lib/MessageBuilder.js"));
  const { AIRich, Button, ButtonV2, Carousel } = HaimiyaBuilder;
  
  const pluginConfig = {
    name: "remix",
    alias: ["loadfrom", "rebuild", "editmsg"],
    category: "tools",
    description: "Round-trip edit — reply paigham interaktif (Button/ButtonV2/Carousel/AIRich) nateeja bot phir rekonstruksi via loadFrom()",
    usage: ".remix (reply Bot Messages)\n.remix -list\n.remix -add <teks>\n.remix -delete <id>\n.remix -addbutton <teks>",
    example: '.remix -add "Section naya added ke zariye loadFrom"',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  const PARTICLES = ["✦", "◈", "⟡", "❋", "✺", "⊹"];
  
  function randomParticle() {
    return PARTICLES[Math.floor(Math.random() * PARTICLES.length)];
  }
  
  function parseArgs(args = []) {
    const raw = Array.isArray(args) ? args : [];
    const tokens = raw.flatMap((x) => String(x).trim().split(/\s+/)).filter(Boolean);
  
    const flags = new Set();
    const textParts = [];
  
    for (const t of tokens) {
      if (t.startsWith("-")) {
        flags.add(t.replace(/^-+/, "").toLowerCase());
      } else {
        textParts.push(t);
      }
    }
  
    return { flags, text: textParts.join(" ") };
  }
  
  function detectBuilderKind(quoted) {
    const msg = quoted?.message || quoted;
  
    if (msg?.richResponseMessage || msg?.botForwardedMessage?.message?.richResponseMessage || msg?.botForwardedMessage?.richResponseMessage) {
      return "airich";
    }
  
    if (msg?.buttonsMessage) return "buttonv2";
    if (msg?.interactiveMessage?.carouselMessage) return "carousel";
    if (msg?.interactiveMessage) return "button";
  
    return null;
  }
  
  function frame(title, lines = []) {
    const p = randomParticle();
    return [`╭─「 ${p} ${title} ${p} 」`, "│", ...lines.map((l) => `├ ${l}`), "│", "╰─「 𝘾𝙡𝙤𝙪𝙙 𝙈𝘿 」"].join("\n");
  }
  
  async function sendHelp(sock, chat, prefix) {
    await new AIRich(sock)
      .addText(
        frame("𝙍𝙚𝙢𝙞𝙭 — loadFrom() Demo", [
          "Reply pesan interaktif hasil bot (Button / ButtonV2 / Carousel / AIRich)",
          "",
          `\`${prefix}remix -list\` dekhein fill karein nateeja rekonstruksi`,
          `\`${prefix}remix -add <text>\`  (AIRich) add karein section + edit in-place`,
          `\`${prefix}remix -delete <id>\` (AIRich) delete karein node by id + edit in-place`,
          `\`${prefix}remix -addbutton <text>\` (Button/ButtonV2) add karein Button + bhejein repeat`,
        ])
      )
      .send(chat);
  }
  
  async function handleAIRich(sock, m, quoted, flags, text, prefix) {
    const rich = new AIRich(sock).loadFrom(quoted.message);
    const ids = rich.getIds();
  
    if (flags.has("list") || (!flags.size && !text)) {
      await new AIRich(sock)
        .addText(
          frame("𝙍𝙚𝙢𝙞𝙭 — AIRich Info", [
            `Disclaimer : ${rich._title || "-"}`,
            `Amount node: ${rich.sections.length}`,
            `Id Registered: ${ids.length ? ids.join(", ") : "(maujood nahi hai node beridentitas)"}`,
            "",
            `Istemal karein \`${prefix}remix -add <text>\` ya \`${prefix}remix -delete <id>\``,
          ])
        )
        .send(m.chat);
      m.react("✅");
      return;
    }
  
    if (flags.has("delete")) {
      if (!text) throw new Error(`Sertakan id jo chahte hain delete kiya gaya. Id Available: ${ids.join(", ") || "(kosong)"}`);
      rich.delete(text);
      await rich.sendEdit(m.chat, quoted.id);
      m.react("🗑️");
      return;
    }
  
    if (flags.has("add")) {
      if (!text) throw new Error("Sertakan text jo chahte hain shamil kiya gaya, misaal: -add Salam World");
      const newId = `remix_${Date.now()}`;
      rich.addText(`${randomParticle()} ${text}`, { id: newId });
      await rich.sendEdit(m.chat, quoted.id);
      m.react("✏️");
      return;
    }
  
    throw new Error(`Mode nahi known ke liye AIRich. Istemal karein -list / -add / -delete`);
  }
  
  async function handleButton(sock, m, quoted, text) {
    if (!text) throw new Error("Sertakan text Button, misaal: -addbutton Confirm");
  
    const btn = new Button(sock).loadFrom(quoted.message);
    btn.addReply(text, `remix_${Date.now()}`);
    await btn.send(m.chat, { quoted: m });
    m.react("✅");
  }
  
  async function handleButtonV2(sock, m, quoted, text) {
    if (!text) throw new Error("Sertakan text Button, misaal: -addbutton Confirm");
  
    const btn = new ButtonV2(sock).loadFrom(quoted.message);
    btn.addButton(text);
    await btn.send(m.chat, { quoted: m });
    m.react("✅");
  }
  
  async function handleCarousel(sock, m, quoted) {
    const car = new Carousel(sock).loadFrom(quoted.message);
    await car.send(m.chat, { quoted: m });
    m.react("✅");
  }
  
  async function handler(m, { sock }) {
    const quoted = m.quoted;
    const prefix = m.prefix || ".";
    const { flags, text } = parseArgs(m.args);
  
    if (!quoted) {
      await sendHelp(sock, m.chat, prefix);
      return;
    }
  
    m.react("🤖");
  
    try {
      const kind = detectBuilderKind(quoted);
  
      if (!kind) {
        throw new Error("Paigham jo mein-reply nahi hai nateeja Button, ButtonV2, Carousel, ya AIRich ka bot.");
      }
  
      if (kind === "airich") {
        await handleAIRich(sock, m, quoted, flags, text, prefix);
        return;
      }
  
      if (flags.has("addbutton") || flags.has("add")) {
        if (kind === "button") return await handleButton(sock, m, quoted, text);
        if (kind === "buttonv2") return await handleButtonV2(sock, m, quoted, text);
      }
  
      if (kind === "carousel") {
        return await handleCarousel(sock, m, quoted);
      }
  
      throw new Error(`Paigham Detected ke taur par "${kind}". Istemal karein -addbutton <text> ke liye add kar raha Button.`);
    } catch (error) {
      console.error("[REMIX]", error?.message || error);
      m.react("☢");
      await new AIRich(sock).addText(frame("☢️ 𝙀𝙧𝙧𝙤𝙧", [error?.message || String(error)])).send(m.chat);
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
