// cr: Abdul MD
// tools/typewriter — ek file: metadata + code feature (gabungan se engine8/plugins/tools/typewriter.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "typewriter",
  "command": [
    "typewriter",
    "stream",
    "streamtext",
    "ngetik"
  ],
  "category": "tools",
  "desc": "Demo Effect streaming/typing kar rahe hain — ek Message Text diedit bertahap use karein Feature native WhatsApp message edit (protocolMessage type 14), baghair reply/quote aur baghair tag AI Bot.",
  "usage": ".typewriter <teks>\n.typewriter -speed <ms> <teks>\n.typewriter -chunk <jumlah kata> <teks>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 8,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/typewriter", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/typewriter.js'
  const __hmExports = {};
  const pluginConfig = {
    name: "typewriter",
    alias: ["stream", "streamtext", "ngetik"],
    category: "tools",
    description: "Demo Effect streaming/typing kar rahe hain — ek paigham text diedit bertahap istemal karein feature native WhatsApp paigham edit (protocolMessage type 14), baghair reply/quote aur baghair tag AI Bot.",
    usage: ".typewriter <teks>\n.typewriter -speed <ms> <teks>\n.typewriter -chunk <jumlah kata> <teks>",
    example: ".typewriter -speed 400 -chunk 4 Salam! Ye demo Effect typing kar rahe hain mein WhatsApp.",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 8,
    energi: 1,
    isEnabled: true,
  };
  
  const MIN_SPEED = 350;
  const MAX_STEPS = 60;
  
  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  
  /**
 * Parse "-speed 500 -chunk 4 Remaining Text yahan" ban gaya
 * { flags: { speed: "500", chunk: "4" }, text: "Remaining text yahan" }
 */
  function parseArgs(args = []) {
    const raw = Array.isArray(args) ? args : [];
    const tokens = raw.flatMap((x) => String(x).trim().split(/\s+/)).filter(Boolean);
  
    const flags = {};
    const textParts = [];
  
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i];
  
      if (t.startsWith("-")) {
        const key = t.replace(/^-+/, "").toLowerCase();
        const next = tokens[i + 1];
  
        if (next !== undefined && !next.startsWith("-") && /^\d+$/.test(next)) {
          flags[key] = next;
          i++;
        } else {
          flags[key] = true;
        }
        continue;
      }
  
      textParts.push(t);
    }
  
    return { flags, text: textParts.join(" ") };
  }
  
  /**
 * Broken Text toh array Sentence kumulatif (progressive reveal),
 * badh gaya `wordsPerStep` Word har step. Elemen aakhri
 * hamesha Text Complete.
 */
  function progressiveReveal(text, wordsPerStep = 3) {
    const words = text.trim().split(/\s+/).filter(Boolean);
    const steps = [];
  
    for (let i = wordsPerStep; i < words.length; i += wordsPerStep) {
      steps.push(words.slice(0, i).join(" "));
    }
  
    steps.push(words.join(" "));
  
    return steps;
  }
  
  async function handler(m, { sock }) {
    const prefix = m.prefix || ".";
    const { flags, text } = parseArgs(m.args);
  
    if (!text) {
      await m.reply(
        `⌨️ *Typewriter — Streaming Edit Demo*\n\n` +
          `Bhejein text jo appeared bertahap ke sath mengedit paigham jo sama (native WhatsApp paigham edit), nahi hai bhej raha paigham naya har step. Nahi maujood hai reply/quote aur nahi maujood hai tag AI Bot.\n\n` +
          `\`${prefix}typewriter <text>\`\n` +
          `\`${prefix}typewriter -speed <ms> <text>\` — default 700ms, min ${MIN_SPEED}ms\n` +
          `\`${prefix}typewriter -chunk <n> <text>\` — Word per step, default 3`
      );
      return;
    }
  
    const speed = Math.max(MIN_SPEED, Number(flags.speed) || 700);
    const wordsPerStep = Math.max(1, Number(flags.chunk) || 3);
  
    m.react("⌨️");
  
    try {
      const steps = progressiveReveal(text, wordsPerStep).slice(0, MAX_STEPS);
  
      const sent = await sock.sendMessage(m.chat, { text: steps[0] });
  
      for (let i = 1; i < steps.length; i++) {
        await sleep(speed);
        await sock.sendMessage(m.chat, { text: steps[i], edit: sent.key });
      }
  
      m.react("✅");
    } catch (error) {
      console.error("[TYPEWRITER]", error?.message || error);
      m.react("☢");
      await m.reply(`☢️ Error: ${error?.message || String(error)}`);
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
