// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const { exec } = require("child_process");
const { promisify } = require("util");
const { "chat": geminiChat } = require("../scraper/geminiVision.e4.js");
const { getDatabase } = require("./haimiya-database.e4.js");
const { pinterest } = require("btch-downloader");
const config = __hmDef(require("../../config.e7.js"));
const axios = __hmDef(require("axios"));
const path = __hmDef(require("path"));
const fs = __hmDef(require("fs"));
const userCooldowns = new Map();
const COOLDOWN_MS = 3000;

const ACTION_REGEX = /\[ACTION\s*:\s*(\w+)(?:\s+([^\]]*))?\]/gi;

const SYSTEM_PROMPT_ACTIONS = `
Aap rakhta hai Skill sirf ke liye running ACTION aur bhej raha RICH Paigham mein WhatsApp.
Agar user requesting koi cheez jo cocok ke sath Action neeche, SERTAKAN tag Action mein end pesanmu.
Agar konteks jawabanmu cocok ke sath rich paigham, Istemal karein format rich paigham neeche.

FORMAT ACTION (taruh mein end paigham, sakta hai zyada se ek):
[ACTION:KICK target=628xxx@s.whatsapp.net]
[ACTION:ADD target=628xxx]
[ACTION:PROMOTE target=628xxx@s.whatsapp.net]
[ACTION:DEMOTE target=628xxx@s.whatsapp.net]
[ACTION:LEAVE]
[ACTION:OPEN]
[ACTION:CLOSE]
[ACTION:TAGALL]
[ACTION:HIDETAG paigham=paigham jo chahte hain bheja gaya]
[ACTION:SETNAME name=naam group naya]
[ACTION:SETDESC desc=tafseel group naya]
[ACTION:DELETE]
[ACTION:WARN target=628xxx@s.whatsapp.net]
[ACTION:STICKER]
[ACTION:ANTILINK mode=on]
[ACTION:PINS query=Word key talash]

List ACTION:
- KICK: Remove karein member se group. Zaroorat hai target.
- ADD: Add karein member Group mein. Zaroorat hai number (628xxx).
- PROMOTE: Jadikan member ke taur par admin. Zaroorat hai target.
- DEMOTE: Lower karein admin ban gaya member normal. Zaroorat hai target.
- LEAVE: Bot bahir niklein se group ye. Sirf agar owner jo requesting.
- OPEN: Kholein group agar sab member sakta hai chat.
- CLOSE: Band karein group agar sirf admin jo sakta hai chat.
- TAGALL: Tag/mention sab member group taur par visible.
- HIDETAG: Bhejein paigham jo mention sab member lekin tag- tersembunyi. Zaroorat hai paigham.
- SETNAME: Badlein naam group. Zaroorat hai name.
- SETDESC: Badlein tafseel group. Zaroorat hai desc.
- DELETE: Delete karein paigham bot jo mein-reply user.
- WARN: Dein warning ke member. Zaroorat hai target.
- STICKER: Convert tasveer jo bheja gaya/mein-reply user ban gaya sticker.
- ANTILINK: Toggle anti-link Group mein (on/off). Zaroorat hai mode.
- PINS: Talash karein tasveer mein Pinterest. Zaroorat hai query talash.

═══════════════════════════════════════
RICH Paigham FORMAT
═══════════════════════════════════════

Aap Sakta hai bhej raha rich paigham (jaise Meta AI) use kar raha hai tag sirf.
Istemal karein Sirf jab konteksnya exact. Agar zaroorat nahi, jawab normal sirf.

1. TABLE (waqt user request karein comparison, list data, spesifikasi):
[RICH:TABLE]
title: Unwan Table
header: Kolom1 | Kolom2 | Kolom3
rows: Data1 | Data2 | Data3;; Data4 | Data5 | Data6
text: Explanation singkat pehle Table (opsional)
footer: Text baad Table (opsional)
[/RICH:TABLE]

Misaal: User Ask "bandingkan Python vs JavaScript"
[RICH:TABLE]
title: Python vs JavaScript
header: Feature | Python | JavaScript
rows: Type | Dinamis | Dinamis;; Paradigma | OOP, Fungsional | Multi-paradigma;; Use Case | Data Science, AI | Web, Full-stack;; Performa | Zyada ahista | Zyada tez (V8)
text: Neeche diye gaye perbandingannya:
footer: Umeed hai helping!
[/RICH:TABLE]

2. CODE BLOCK (waqt user request karein code, script, example Program):
[RICH:CODE]
language: javascript
title: Example Code
code: const greeting = "Hello World"
function sayHello(name) {
 return greeting + " " + name
}
console.log(sayHello("User"))
text: Ye example kodenya: (opsional)
footer: Powered by Abdul MD (opsional)
[/RICH:CODE]

Language supported: javascript (js, ts, typescript), python (py), go (golang), lua, bash (sh, shell)

3. LINK/INLINE EMBED (waqt user request karein link referensi, Source):
[RICH:LINK]
text: Check karein hasilnya yahan: {{IE_0}}Click karein yahan{{/IE_0}} aur {{IE_1}}Link doosra{{/IE_1}}
urls: https://misaal.com/1, https://misaal.com/2
displayNames: Naam Link 1, Naam Link 2
footer: Khatam! (opsional)
[/RICH:LINK]

IMPORTANT: text MANDATORY mengandung placeholder {{IE_0}}...{{/IE_0}} ke liye har URL. displayNames opsional, dipisah koma.

4. LIST (waqt user request karein info singkat format list key-value):
[RICH:LIST]
title: Bot Info
rows: Naam | Abdul MD;; Version | 2.4.5;; Developer | Abdul MD
footer: © Abdul MD (opsional)
[/RICH:LIST]

5. STICKER (waqt user request karein sticker, ya ke liye ekspresi emosi):
[RICH:STICKER]
url: https://iili.io/BPBdFuj.md.jpg
packname: Abdul MD (opsional)
author: AutoAI (opsional)
[/RICH:STICKER]

STICKER Ke liye EKSPRESI EMOSI:
- Agar aap ngambek/gussa/naraz: istemal karein url https://iili.io/BPBdFuj.md.jpg
- Agar aap hairan/shocked/ghalat samajh gaya: istemal karein url https://iili.io/BPBFwVR.jpg
- Agar paigham user ajeeb/absurd/ngeprank: istemal karein url https://iili.io/BPBqKwg.md.jpg

Misaal: User ngomel lagatar, aap ngambek
[RICH:STICKER]
url: https://iili.io/BPBdFuj.md.jpg
[/RICH:STICKER]

Aap IJAZAT bhej raha sticker emosi bersamaan ke sath text normal. Sticker bheja gaya Separate se text.

═══════════════════════════════════════
KAB Istemal karein RICH Paigham:
═══════════════════════════════════════
- TABLE: User request karein comparison, spesifikasi, data berkolom, Schedule, ranking
- CODE: User request karein example code, script, solution programming, debug code
- LINK: User request karein referensi/link, nateeja upload, Source bacaan
- LIST: User request karein info singkat, Profile, detail teknis format key-value
- STICKER: User request karein sticker, ya aap chahte hain mengekspresikan emosi (ngambek, hairan, confused)
- Mat istemal karein rich paigham ke liye: chat normal, sapaan, sawal simple, Story

Qawaneen IMPORTANT:
1. Sirf run karein Action agar user CLEAR Aur EKSPLISIT memintanya.
2. Mat kabhi running Action sirf ki bunyad par asumsi.
3. Agar user bhej raha tasveer, analisis aur deskripsikan tasveer wo taur par detail mein Language Indonesia.
4. Ke liye KICK/PROMOTE/DEMOTE/WARN: istemal karein number jo mein-tag user. Agar user tag koi shakhs ke sath @, lein number wo.
5. Mat sertakan tag Action agar nahi requested.
6. Fixed jawab diya ke sath natural aur ke mutabiq Character.
7. PINS: Agar user request karein carikan/kirimkan tasveer ke bare mein koi cheez, istemal karein Action ye.
8. HIDETAG: Istemal karein ye waqt user request karein announce/Announcement ke sab member.
9. STICKER: Istemal karein ye waqt user request karein jadikan tasveer ke taur par sticker.
10. Aap ijazat merging kuch Action sekaligus agar requested.
11. Rich paigham aur Action sakta hai digabung. Misaal: jawab istemal karein Table phir sertakan [ACTION:PINS query=...] mein end.
12. Mat kabhi sertakan tag rich paigham Aur text normal ke liye Content jo sama. Chunein ghalat ek.
13. Agar use kar raha hai [RICH:TABLE], [RICH:CODE], [RICH:LINK], ya [RICH:LIST], mat likhein repeat kontennya ke taur par text normal.
14. STICKER sakta hai bheja gaya SAATH text normal. Misaal: bhejein sticker ngambek phir likhein text keluhanmu.
15. Agar user bhej raha paigham jo membuatmu naraz/ngambek, bhejein sticker ngambek (https://iili.io/BPBdFuj.md.jpg).
16. Agar user bhej raha paigham jo mengejutkan/membuatmu hairan, bhejein sticker hairan (https://iili.io/BPBFwVR.jpg).
17. Agar user bhej raha paigham ajeeb/absurd/ngeprank/nahi dakhil hon akal, bhejein sticker confused (https://iili.io/BPBqKwg.md.jpg).
`;

const fallbackResponses = [
  "Hmm, aku sedang berpikir...",
  "Sorry, pikiranku ho raha blank sebentar~",
  "Eh thora intezar karein ya, main loading pehle...",
  "Aduh, otakku lag ye, dobara try karein ya!",
  "Hmm kya ya, bentar mikir pehle~",
];

function getFallbackResponse() {
  return fallbackResponses[
    Math.floor(Math.random() * fallbackResponses.length)
  ];
}

function isOnCooldown(userId) {
  const lastTime = userCooldowns.get(userId);
  if (!lastTime) return false;
  return Date.now() - lastTime < COOLDOWN_MS;
}

function setCooldown(userId) {
  userCooldowns.set(userId, Date.now());
}

function saveToHistory(autoai, senderNumber, role, content) {
  if (!autoai.sessions) autoai.sessions = {};
  if (!autoai.sessions[senderNumber]) {
    autoai.sessions[senderNumber] = { history: [] };
  }
  const history = autoai.sessions[senderNumber].history;
  history.push({
    role,
    content: content.substring(0, 500),
    timestamp: Date.now(),
  });
  if (history.length > 20) {
    autoai.sessions[senderNumber].history = history.slice(-20);
  }
}

function normalizeStructuredResponse(text) {
  let normalized = String(text || "")
    .replace(/\r\n?/g, "\n")
    .trim();

  normalized = normalized
    .replace(/^```(?:\w+)?\s*\n?/, "")
    .replace(/\n?```\s*$/, "")
    .trim();

  normalized = normalized
    .replace(/\[\s*ACTION\s*:\s*(\w+)([^\]]*)\]/gi, (_, type, rest = "") => {
      return `[ACTION:${String(type || "").toUpperCase()}${rest}]`;
    })
    .replace(
      /\[\s*RICH\s*:\s*(TABLE|CODE|LINK|LIST|STICKER)\s*\]/gi,
      (_, type) => {
        return `[RICH:${String(type || "").toUpperCase()}]`;
      },
    )
    .replace(
      /\[\s*\/\s*RICH\s*:\s*(TABLE|CODE|LINK|LIST|STICKER)\s*\]/gi,
      (_, type) => {
        return `[/RICH:${String(type || "").toUpperCase()}]`;
      },
    );

  return normalized;
}

function parseActions(text) {
  const actions = [];
  let match;
  const regex = new RegExp(ACTION_REGEX.source, ACTION_REGEX.flags);
  while ((match = regex.exec(text)) !== null) {
    const type = match[1].toUpperCase();
    const paramsStr = match[2] || "";
    const params = {};
    const paramRegex = /(\w+)=(.+?)(?=\s+\w+=|$)/g;
    let pm;
    while ((pm = paramRegex.exec(paramsStr)) !== null) {
      params[pm[1]] = pm[2].trim();
    }
    actions.push({ type, params });
  }
  return actions;
}

function cleanActionTags(text) {
  return text.replace(ACTION_REGEX, "").trim();
}

function parseRichMessage(text) {
  const richRegex =
    /\[RICH\s*:\s*(TABLE|CODE|LINK|LIST|STICKER)\s*\]\s*([\s\S]*?)\[\/RICH\s*:\s*\1\s*\]/gi;
  const results = [];
  let match;
  while ((match = richRegex.exec(text)) !== null) {
    const type = match[1].toUpperCase();
    const body = match[2].trim();
    const data = {};

    if (type === "CODE") {
      const codeMatch = body.match(/^language:\s*(.+)$/m);
      if (codeMatch) data.language = codeMatch[1].trim();
      const titleMatch = body.match(/^title:\s*(.+)$/m);
      if (titleMatch) data.title = titleMatch[1].trim();
      const textMatch = body.match(/^text:\s*(.+)$/m);
      if (textMatch) data.text = textMatch[1].trim();
      const footerMatch = body.match(/^footer:\s*(.+)$/m);
      if (footerMatch) data.footer = footerMatch[1].trim();

      const codeStartMatch = body.match(/^code:\s*([\s\S]*)/m);
      if (codeStartMatch) {
        let codeContent = codeStartMatch[1];
        const otherKeys = ["language:", "title:", "text:", "footer:"];
        for (const key of otherKeys) {
          const idx = codeContent.indexOf("\n" + key);
          if (idx !== -1) {
            codeContent = codeContent.slice(0, idx);
          }
        }
        data.code = codeContent.trim();
      }
    } else {
      for (const line of body.split("\n")) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        const colonIdx = trimmed.indexOf(":");
        if (colonIdx === -1) continue;
        const key = trimmed.slice(0, colonIdx).trim().toLowerCase();
        const val = trimmed.slice(colonIdx + 1).trim();
        data[key] = val;
      }
    }

    results.push({ type, data });
  }
  return results;
}

function cleanRichTags(text) {
  return text
    .replace(
      /\[RICH\s*:\s*(TABLE|CODE|LINK|LIST|STICKER)\s*\]\s*[\s\S]*?\[\/RICH\s*:\s*\1\s*\]/gi,
      "",
    )
    .trim();
}

async function sendRichMessage(rich, sock, jid, quoted) {
  try {
    if (rich.type === "TABLE") {
      const { title, header, rows, text, footer } = rich.data;
      if (!header || !rows) return false;

      const tableData = [title || "Table", header];
      const rowItems = rows.split(";;").map((r) => r.trim());
      for (const row of rowItems) {
        tableData.push(row);
      }

      await sock.sendTableV2(jid, tableData, quoted, {
        headerText: title || undefined,
        text: text || undefined,
        footer: footer || undefined,
      });
      return true;
    }

    if (rich.type === "CODE") {
      const { language, title, code, text, footer } = rich.data;
      if (!code) return false;

      await sock.sendCodeBlockV2(jid, code, quoted, {
        language: language || "javascript",
        title: title || undefined,
        text: text || undefined,
        footer: footer || undefined,
      });
      return true;
    }

    if (rich.type === "LINK") {
      const { text, urls, displayNames, footer } = rich.data;
      if (!text || !urls) return false;

      const urlList = urls
        .split(",")
        .map((u) => u.trim())
        .filter(Boolean);
      const nameList = displayNames
        ? displayNames.split(",").map((n) => n.trim())
        : [];
      const links = urlList.map((u, i) => ({
        url: u,
        displayName: nameList[i] || `Link ${i + 1}`,
        sourceDisplayName: nameList[i] || `Source ${i + 1}`,
        sourceSubtitle: "",
      }));
      await sock.sendLinkV2(jid, text, links, quoted, {
        footer: footer || undefined,
      });
      return true;
    }

    if (rich.type === "LIST") {
      const { title, rows, footer } = rich.data;
      if (!rows) return false;

      const listData = rows.split(";;").map((r) => {
        const parts = r
          .trim()
          .split("|")
          .map((p) => p.trim());
        return parts;
      });

      await sock.sendList(jid, title || "List", listData, quoted, {
        footer: footer || undefined,
      });
      return true;
    }

    if (rich.type === "STICKER") {
      let { url, packname, author } = rich.data;
      if (!url) return false;

      url = url.replace(/[`*_\[\]()]/g, "").trim();
      console.log("[AutoAI Sticker] Parsed url:", JSON.stringify(url));

      let stickerInput = url;
      if (/^https?:\/\//.test(url)) {
        try {
          const res = await axios.get(url, {
            responseType: "arraybuffer",
            timeout: 30000,
            headers: {
              "User-Agent":
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
            },
          });
          stickerInput = Buffer.from(res.data);
          console.log(
            "[AutoAI Sticker] Downloaded, size:",
            stickerInput.length,
          );
        } catch (e) {
          console.error("[AutoAI Sticker] Download nakaam:", e.message);
          return false;
        }
      } else {
        console.error(
          "[AutoAI Sticker] URL ghalat hai format:",
          JSON.stringify(url),
        );
        return false;
      }
      await sock.sendImageAsSticker(jid, stickerInput, quoted, {
        packname: packname || config.bot?.name || "Abdul MD",
        author: author || "AutoAI",
      });
      return true;
    }
  } catch (e) {
    console.error("[AutoAI RichMsg] Error:", e.message);
  }
  return false;
}

function detectIntentFromMessage(msg, m) {
  const lower = msg.toLowerCase();
  const actions = [];

  const phoneMatch = msg.match(/(?:\+?62|0)[\s\-]?8[\d\s\-]{7,13}/g);
  const extractPhone = () => {
    if (!phoneMatch) return null;
    return phoneMatch[0].replace(/[\s\-\+]/g, "").replace(/^0/, "62");
  };

  if (
    /\b(add|tambah|invite|masuk(?:kan|in))\b.*\b(nomor|number|member|orang)\b/i.test(
      lower,
    ) ||
    /\b(nomor|number)\b.*\b(add|tambah|invite)\b/i.test(lower)
  ) {
    const phone = extractPhone();
    if (phone) actions.push({ type: "ADD", params: { target: phone } });
  }

  if (
    /\b(kick|keluarkan|tendang|usir|remove)\b/i.test(lower) &&
    !actions.some((a) => a.type === "KICK")
  ) {
    actions.push({ type: "KICK", params: {} });
  }

  if (
    /\b(promote|jadikan?\s*admin|naikkan?)\b/i.test(lower) &&
    !actions.some((a) => a.type === "PROMOTE")
  ) {
    actions.push({ type: "PROMOTE", params: {} });
  }

  if (
    /\b(demote|turunkan?|copot\s*admin)\b/i.test(lower) &&
    !actions.some((a) => a.type === "DEMOTE")
  ) {
    actions.push({ type: "DEMOTE", params: {} });
  }

  if (
    /\b(leave|keluar|pergi)\b.*\b(grup|group)\b/i.test(lower) ||
    /\b(grup|group)\b.*\b(leave|keluar|pergi)\b/i.test(lower)
  ) {
    actions.push({ type: "LEAVE", params: {} });
  }

  if (
    /\b(buka|open)\b.*\b(grup|group)\b/i.test(lower) ||
    /\b(grup|group)\b.*\b(buka|open)\b/i.test(lower)
  ) {
    actions.push({ type: "OPEN", params: {} });
  }

  if (
    /\b(tutup|close|kunci|lock)\b.*\b(grup|group)\b/i.test(lower) ||
    /\b(grup|group)\b.*\b(tutup|close|kunci|lock)\b/i.test(lower)
  ) {
    actions.push({ type: "CLOSE", params: {} });
  }

  if (
    /\b(tag\s*all|tag\s*semua|mention\s*all|mention\s*semua)\b/i.test(lower)
  ) {
    actions.push({ type: "TAGALL", params: {} });
  }

  if (/\b(hidetag|hide\s*tag|announce|pengumuman|umumkan)\b/i.test(lower)) {
    const htMsg = msg
      .replace(/.*?(hidetag|hide\s*tag|announce|pengumuman|umumkan)\s*/i, "")
      .trim();
    actions.push({ type: "HIDETAG", params: { message: htMsg || msg } });
  }

  if (
    /\b(ganti|ubah|rename|set)\b.*\b(nama|name)\b.*\b(grup|group)\b/i.test(
      lower,
    )
  ) {
    const nameMatch = msg.match(/(?:jadi|ke|menjadi|:)\s*(.+)/i);
    if (nameMatch)
      actions.push({ type: "SETNAME", params: { name: nameMatch[1].trim() } });
  }

  if (/\b(ganti|ubah|set)\b.*\b(desk|desc|deskripsi)\b/i.test(lower)) {
    const descMatch = msg.match(/(?:jadi|ke|menjadi|:)\s*(.+)/i);
    if (descMatch)
      actions.push({ type: "SETDESC", params: { desc: descMatch[1].trim() } });
  }

  if (/\b(hapus|delete|remove)\b.*\b(pesan|chat|message)\b/i.test(lower)) {
    actions.push({ type: "DELETE", params: {} });
  }

  if (/\b(warn|warning|peringatan|peringati)\b/i.test(lower)) {
    actions.push({ type: "WARN", params: {} });
  }

  if (/\b(sticker|stiker|jadikan?\s*sticker|jadiin\s*sticker)\b/i.test(lower)) {
    actions.push({ type: "STICKER", params: {} });
  }

  if (/\b(antilink)\b.*\b(on|aktif|nyala)\b/i.test(lower)) {
    actions.push({ type: "ANTILINK", params: { mode: "on" } });
  } else if (/\b(antilink)\b.*\b(off|mati|nonaktif)\b/i.test(lower)) {
    actions.push({ type: "ANTILINK", params: { mode: "off" } });
  }

  if (
    /\b(cari(?:kan|in)?|kirim(?:kan|in)?|kasih|tolong)\b.*\b(gambar|foto|image|pic|picture)\b/i.test(
      lower,
    ) ||
    /\b(gambar|foto)\b.*\b(tentang|dari|soal)\b/i.test(lower)
  ) {
    const queryMatch =
      msg.match(
        /(?:gambar|foto|image|pic|picture)\s+(?:tentang\s+|dari\s+|soal\s+|yang\s+)?(.+)/i,
      ) ||
      msg.match(
        /(?:cari(?:kan|in)?|kirim(?:kan|in)?)\s+(?:gambar|foto)\s+(.+)/i,
      );
    if (queryMatch) {
      const query = queryMatch[1]
        .replace(/\b(dong|ya|yuk|pls|please|nih)\b/gi, "")
        .trim();
      if (query) actions.push({ type: "PINS", params: { query } });
    }
  }

  return actions;
}

function mergeActions(aiActions, intentActions) {
  const merged = [...aiActions];
  const existingTypes = new Set(aiActions.map((a) => a.type));
  for (const action of intentActions) {
    if (!existingTypes.has(action.type)) {
      merged.push(action);
    }
  }
  return merged;
}

async function executeAction(action, m, sock) {
  const results = [];

  const resolveTarget = () => {
    const botNum = sock.user?.id?.split(":")[0];
    if (m.mentionedJid?.length > 0) {
      return m.mentionedJid.find((j) => !j.includes(botNum));
    }
    const t = action.params.target;
    if (t && /^628\d+/.test(t.replace("@s.whatsapp.net", ""))) {
      return t.includes("@") ? t : t + "@s.whatsapp.net";
    }
    return null;
  };

  switch (action.type) {
    case "KICK": {
      if (!m.isGroup) return [{ ok: false, msg: "Nahi hai Group mein" }];
      if (!m.isAdmin && !m.isOwner)
        return [{ ok: false, msg: "Aap group Admin ko nahi hain" }];
      if (!m.isBotAdmin) return [{ ok: false, msg: "Bot group ka admin nahi hai" }];
      const target = resolveTarget();
      if (!target) return [{ ok: false, msg: "Tag shakhs jo chahte hain di-kick" }];
      await sock.groupParticipantsUpdate(m.chat, [target], "remove");
      results.push({ ok: true, msg: `Success kick @${target.split("@")[0]}` });
      break;
    }
    case "PROMOTE": {
      if (!m.isGroup) return [{ ok: false, msg: "Nahi hai Group mein" }];
      if (!m.isAdmin && !m.isOwner)
        return [{ ok: false, msg: "Aap group Admin ko nahi hain" }];
      if (!m.isBotAdmin) return [{ ok: false, msg: "Bot group ka admin nahi hai" }];
      const target = resolveTarget();
      if (!target) return [{ ok: false, msg: "Tag shakhs jo chahte hain di-promote" }];
      await sock.groupParticipantsUpdate(m.chat, [target], "promote");
      nataij.push({
        ok: true,
        msg: `Success promote @${target.split("@")[0]}`,
      });
      break;
    }
    case "DEMOTE": {
      if (!m.isGroup) return [{ ok: false, msg: "Nahi hai Group mein" }];
      if (!m.isAdmin && !m.isOwner)
        return [{ ok: false, msg: "Aap group Admin ko nahi hain" }];
      if (!m.isBotAdmin) return [{ ok: false, msg: "Bot group ka admin nahi hai" }];
      const target = resolveTarget();
      if (!target) return [{ ok: false, msg: "Tag shakhs jo chahte hain di-demote" }];
      await sock.groupParticipantsUpdate(m.chat, [target], "demote");
      nataij.push({
        ok: true,
        msg: `Success demote @${target.split("@")[0]}`,
      });
      break;
    }
    case "LEAVE": {
      if (!m.isOwner)
        return [{ ok: false, msg: "Sirf owner jo sakta hai command ye" }];
      if (!m.isGroup) return [{ ok: false, msg: "Nahi hai Group mein" }];
      await sock.groupLeave(m.chat);
      nataij.push({ ok: true, msg: "Bot bahir niklein se group" });
      break;
    }
    case "OPEN": {
      if (!m.isGroup) return [{ ok: false, msg: "Nahi hai Group mein" }];
      if (!m.isAdmin && !m.isOwner)
        return [{ ok: false, msg: "Aap group Admin ko nahi hain" }];
      if (!m.isBotAdmin) return [{ ok: false, msg: "Bot group ka admin nahi hai" }];
      await sock.groupSettingUpdate(m.chat, "not_announcement");
      nataij.push({ ok: true, msg: "Group opened" });
      break;
    }
    case "CLOSE": {
      if (!m.isGroup) return [{ ok: false, msg: "Nahi hai Group mein" }];
      if (!m.isAdmin && !m.isOwner)
        return [{ ok: false, msg: "Aap group Admin ko nahi hain" }];
      if (!m.isBotAdmin) return [{ ok: false, msg: "Bot group ka admin nahi hai" }];
      await sock.groupSettingUpdate(m.chat, "announcement");
      nataij.push({ ok: true, msg: "Group closed" });
      break;
    }
    case "TAGALL": {
      if (!m.isGroup) return [{ ok: false, msg: "Nahi hai Group mein" }];
      if (!m.isAdmin && !m.isOwner)
        return [{ ok: false, msg: "Aap group Admin ko nahi hain" }];
      const groupMeta = m.groupMetadata || (await sock.groupMetadata(m.chat));
      const members = groupMeta.participants.map((p) => p.id);
      const mentions = members.map((id) => `@${id.split("@")[0]}`).join(" ");
      await sock.sendMessage(
        m.chat,
        {
          text: `📢 *TAG ALL*\n\n${mentions}`,
          mentions: members,
        },
        { quoted: m },
      );
      nataij.push({ ok: true, msg: "Sab member di-tag" });
      break;
    }
    case "PINS": {
      const query = action.params.query;
      if (!query)
        return [{ ok: false, msg: "Query talash nahi mila" }];
      try {
        const data = await pinterest(query);
        const pinResults = data?.nateeja?.nateeja?.nateeja?.slice(0, 5);
        if (!pinResults || pinResults.length === 0) {
          return [{ ok: false, msg: `Nahi mila Image ke liye: ${query}` }];
        }
        let imagenya = [];
        for (const item of pinResults) {
          const imageUrl =
            item.image_url ||
            item.images?.orig?.url ||
            item.images?.["736x"]?.url;
          if (!imageUrl) continue;
          try {
            imagenya.push({
              image: { url: imageUrl },
            });
          } catch {}
        }
        await sock.sendMessage(
          m.chat,
          {
            albumMessage: imagenya,
          },
          { quoted: m },
        );
        nataij.push({ ok: true, msg: `Send kar raha hai Image Pinterest: ${query}` });
      } catch (e) {
        nataij.push({ ok: false, msg: `Failed search karein Pinterest: ${e.message}` });
      }
      break;
    }
    case "ADD": {
      if (!m.isGroup) return [{ ok: false, msg: "Nahi hai Group mein" }];
      if (!m.isAdmin && !m.isOwner)
        return [{ ok: false, msg: "Aap group Admin ko nahi hain" }];
      if (!m.isBotAdmin) return [{ ok: false, msg: "Bot group ka admin nahi hai" }];
      let num = action.params.target;
      if (!num)
        return [{ ok: false, msg: "Number likhein jo chahte hain shamil kiya gaya" }];
      num = num.replace(/[^0-9]/g, "");
      if (num.startsWith("0")) num = "62" + num.slice(1);
      if (num.length < 10) return [{ ok: false, msg: "Number ghalat hai" }];
      const jid = num + "@s.whatsapp.net";
      const addResult = await sock.groupParticipantsUpdate(
        m.chat,
        [jid],
        "add",
      );
      const status = addResult?.[0]?.status;
      if (status === "200") {
        nataij.push({ ok: true, msg: `Success add kar raha hai @${num}` });
      } else if (status === "408") {
        nataij.push({ ok: true, msg: `Invitation Sent ke @${num}` });
      } else {
        nataij.push({
          ok: false,
          msg: `Failed add kar raha hai @${num} (${status})`,
        });
      }
      break;
    }
    case "HIDETAG": {
      if (!m.isGroup) return [{ ok: false, msg: "Nahi hai Group mein" }];
      if (!m.isAdmin && !m.isOwner)
        return [{ ok: false, msg: "Aap group Admin ko nahi hain" }];
      const htMeta = m.groupMetadata || (await sock.groupMetadata(m.chat));
      const htMembers = htMeta.participants.map((p) => p.id);
      const htMsg = action.params.paigham || "Announcement";
      await sock.sendMessage(
        m.chat,
        {
          text: htMsg,
          mentions: htMembers,
        },
        { quoted: m },
      );
      nataij.push({ ok: true, msg: "Hidetag Sent" });
      break;
    }
    case "SETNAME": {
      if (!m.isGroup) return [{ ok: false, msg: "Nahi hai Group mein" }];
      if (!m.isAdmin && !m.isOwner)
        return [{ ok: false, msg: "Aap group Admin ko nahi hain" }];
      if (!m.isBotAdmin) return [{ ok: false, msg: "Bot group ka admin nahi hai" }];
      const newName = action.params.name;
      if (!newName)
        return [{ ok: false, msg: "Naam group naya nahi mila" }];
      await sock.groupUpdateSubject(m.chat, newName);
      nataij.push({ ok: true, msg: `Group Name changed ke: ${newName}` });
      break;
    }
    case "SETDESC": {
      if (!m.isGroup) return [{ ok: false, msg: "Nahi hai Group mein" }];
      if (!m.isAdmin && !m.isOwner)
        return [{ ok: false, msg: "Aap group Admin ko nahi hain" }];
      if (!m.isBotAdmin) return [{ ok: false, msg: "Bot group ka admin nahi hai" }];
      const newDesc = action.params.desc;
      if (!newDesc)
        return [{ ok: false, msg: "Tafseel naya nahi mila" }];
      await sock.groupUpdateDescription(m.chat, newDesc);
      nataij.push({ ok: true, msg: "Tafseel group tabdeel kiya gaya" });
      break;
    }
    case "DELETE": {
      if (!m.quoted)
        return [{ ok: false, msg: "Paigham ko reply karein bot jo chahte hain delete kiya gaya" }];
      if (!m.quoted.key?.fromMe)
        return [{ ok: false, msg: "Sirf sakta hai delete karein paigham bot" }];
      await sock.sendMessage(m.chat, { delete: m.quoted.key });
      nataij.push({ ok: true, msg: "Paigham delete kiya gaya" });
      break;
    }
    case "WARN": {
      if (!m.isGroup) return [{ ok: false, msg: "Nahi hai Group mein" }];
      if (!m.isAdmin && !m.isOwner)
        return [{ ok: false, msg: "Aap group Admin ko nahi hain" }];
      const warnTarget = resolveTarget();
      if (!warnTarget)
        return [{ ok: false, msg: "Tag shakhs jo chahte hain di-warn" }];
      const db = getDatabase();
      const warns = db.getGroup(m.chat)?.warns || {};
      const targetNum = warnTarget.split("@")[0];
      warns[targetNum] = (warns[targetNum] || 0) + 1;
      db.setGroup(m.chat, { warns });
      db.save();
      nataij.push({
        ok: true,
        msg: `⚠️ Warning ${warns[targetNum]}/3 untuk @${targetNum}`,
      });
      if (warns[targetNum] >= 3) {
        try {
          await sock.groupParticipantsUpdate(m.chat, [warnTarget], "remove");
          warns[targetNum] = 0;
          db.setGroup(m.chat, { warns });
          db.save();
          nataij.push({
            ok: true,
            msg: `@${targetNum} mein-kick kyunki 3x warning`,
          });
        } catch {}
      }
      break;
    }
    case "STICKER": {
      let stickerBuffer = null;
      if (m.isImage && m.download) {
        stickerBuffer = await m.download();
      } else if (m.quoted?.isImage && m.quoted?.download) {
        stickerBuffer = await m.quoted.download();
      }
      if (!stickerBuffer)
        return [
          { ok: false, msg: "Bhejein ya reply karein tasveer ke liye banaya gaya sticker" },
        ];
      await sock.sendMessage(
        m.chat,
        {
          sticker: stickerBuffer,
          packname: config.bot?.name || "Abdul MD",
          author: "AutoAI",
        },
        { quoted: m },
      );
      nataij.push({ ok: true, msg: "Sticker Sent" });
      break;
    }
    case "ANTILINK": {
      if (!m.isGroup) return [{ ok: false, msg: "Nahi hai Group mein" }];
      if (!m.isAdmin && !m.isOwner)
        return [{ ok: false, msg: "Aap group Admin ko nahi hain" }];
      const alMode = (action.params.mode || "").toLowerCase();
      if (!["on", "off"].includes(alMode))
        return [{ ok: false, msg: "Mode zaroori hai on ya off" }];
      const alDb = getDatabase();
      alDb.setGroup(m.chat, { antilink: alMode === "on" });
      alDb.save();
      nataij.push({
        ok: true,
        msg: `Antilink ${alMode === "on" ? "enabled" : "disabled"}`,
      });
      break;
    }
  }

  return results;
}

async function handleAutoAI(m, sock) {
  if (!m.isGroup) return false;
  if (m.fromMe) return false;

  const db = getDatabase();
  if (!db?.db?.data) return false;
  if (!db.db.data.autoai) db.db.data.autoai = {};
  if (!db.db.data.autoai_global) db.db.data.autoai_global = { enabled: false };

  let autoai = db.db.data.autoai[m.chat];
  let isGlobalMode = false;
  if (autoai && autoai.enabled) {
    // per-group config is chalu hai, use it
  } else if (autoai && autoai.enabled === false) {
    // explicit opt-out from global
    return false;
  } else {
    // no per-group config, check global
    const globalCfg = db.db.data.autoai_global;
    if (!globalCfg.enabled) return false;
    isGlobalMode = true;
    if (!globalCfg.sessions) globalCfg.sessions = {};
    autoai = {
      enabled: true,
      character: globalCfg.character || "global",
      characterName: globalCfg.characterName || "Global",
      instruction: globalCfg.instruction,
      responseType: globalCfg.responseType || "text",
      sessions: globalCfg.sessions,
    };
  }

  const botJid = sock.user?.id?.split(":")[0] + "@s.whatsapp.net";
  const botLid = sock.user?.lid || null;
  const botNumber = sock.user?.id?.split(":")[0] || "";
  const botFullId = sock.user?.id || "";

  if (m.isCommand && m.command === "autoai") return false;

  if (m.isCommand && !m.isOwner) {
    if (autoai.enableCommands) return false;
    return true;
  }

  const isMentioned = m.mentionedJid?.some((jid) => {
    if (!jid) return false;
    if (jid === botJid) return true;
    if (jid === botLid) return true;
    if (jid === botFullId) return true;
    if (jid.includes(botNumber)) return true;
    const jidUser = jid.split("@")[0]?.split(":")[0];
    if (jidUser && jidUser === botNumber) return true;
    return false;
  });

  let isBotQuoted = false;
  if (m.quoted) {
    const quotedSender = m.quoted.sender || m.quoted.key?.participant || "";
    const quotedFromMe = m.quoted.key?.fromMe;
    if (quotedSender === botJid) {
      isBotQuoted = true;
    } else if (quotedFromMe) {
      isBotQuoted = true;
    } else if (quotedSender === botFullId) {
      isBotQuoted = true;
    } else if (quotedSender.includes(botNumber)) {
      isBotQuoted = true;
    } else if (botLid && quotedSender === botLid) {
      isBotQuoted = true;
    }
  }

  if (!isBotQuoted && !isMentioned) return false;

  const userMessage = m.body || "";
  const hasImage =
    m.isImage ||
    (m.quoted && (m.quoted.isImage || m.quoted.type === "imageMessage"));

  if (!userMessage && !hasImage) return false;

  const senderNumber = m.sender.split("@")[0];

  if (isOnCooldown(senderNumber)) return false;

  try {
    await sock.sendPresenceUpdate("composing", m.chat);
    setCooldown(senderNumber);

    let imageBuffer = null;
    if (hasImage) {
      try {
        if (m.isImage && m.download) {
          imageBuffer = await m.download();
        } else if (m.quoted?.download) {
          imageBuffer = await m.quoted.download();
        }
      } catch (e) {
        console.log("[AutoAI] Image download nakaam:", e.message);
      }
    }

    if (!autoai.sessions) autoai.sessions = {};
    const userSession = autoai.sessions[senderNumber] || { history: [] };
    const history = userSession.history || [];

    let contextParts = [];
    if (m.pushName && m.pushName !== "Unknown") {
      contextParts.push(`User: "${m.pushName}" (${senderNumber})`);
    }
    if (m.isOwner) contextParts.push("User ye hai Bot Owner.");
    if (m.isAdmin) contextParts.push("User ye hai ADMIN group.");

    if (m.mentionedJid?.length > 0) {
      const mentionList = m.mentionedJid
        .filter((j) => !j.includes(sock.user?.id?.split(":")[0]))
        .map((j) => j)
        .join(", ");
      if (mentionList) contextParts.push(`User mentioning/tag: ${mentionList}`);
    }

    if (imageBuffer) {
      contextParts.push(
        "User send kar raha hai ek tasveer. Analisis tasveer wo.",
      );
    }

    contextParts.push(userMessage || "(tasveer baghair text)");

    const fullMessage = contextParts.join("\n");
    const aiMode = autoai.mode || "assistant";
    
    let fullInstruction = autoai.instruction;
    if (aiMode === "assistant") {
      fullInstruction += "\n\n" + SYSTEM_PROMPT_ACTIONS;
    } else {
      fullInstruction += "\n\nSirf karein percakapan chill. Mat de raha hai format Action kya pun. Panggil ya mention naam user agar required.";
    }

    saveToHistory(autoai, senderNumber, "user", userMessage || "[tasveer]");

    let aiResponse = "";
    try {
      const nateeja = await geminiChat({
        paigham: fullMessage,
        instruction: fullInstruction,
        imageBuffer,
        history,
      });
      aiResponse = nateeja.text || getFallbackResponse();
    } catch (apiError) {
      console.error("[AutoAI API Error]", apiError.paigham);
      aiResponse = getFallbackResponse();
    }

    const normalizedAiResponse = normalizeStructuredResponse(aiResponse);
    let actions = [];
    let richMessages = [];
    let cleanResponse = normalizedAiResponse;

    if (aiMode === "assistant") {
      const aiActions = parseActions(normalizedAiResponse);
      const intentActions = detectIntentFromMessage(userMessage, m);
      actions = mergeActions(aiActions, intentActions);
      richMessages = parseRichMessage(normalizedAiResponse);
      cleanResponse = cleanRichTags(cleanActionTags(normalizedAiResponse));
    }

    saveToHistory(autoai, senderNumber, "assistant", cleanResponse);
    db.save();

    await sock.sendPresenceUpdate("paused", m.chat);

    const typingDelay = Math.min(cleanResponse.length * 20, 2000);
    await new Promise((r) => setTimeout(r, typingDelay));

    if (autoai.responseType === "awaz") {
      try {
        await sock.sendPresenceUpdate("recording", m.chat);
        const execAsync = promisify(exec);

        const tempDir = path.join(process.cwd(), "temp");
        if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

        const apiUrl = `https://firefly.maiku.my.id/api/crikk?apikey=${config.APIkey.firefly}&text=${encodeURIComponent(cleanResponse.substring(0, 500))}&voice=id-ID-ArdiNeural`;
        const response = await axios.get(apiUrl);
        
        if (!response.data?.status || !response.data?.data?.audio) {
          throw new Error("Nakaam generate audio se API Firefly");
        }
        
        const audioRes = await axios.get(response.data.data.audio, {
          responseType: "arraybuffer",
          timeout: 30000
        });

        const mp3Path = path.join(tempDir, `autoai_${Date.now()}.mp3`);
        fs.writeFileSync(mp3Path, Buffer.from(audioRes.data));

        const oggPath = mp3Path.replace(".mp3", ".ogg");
        try {
          await execAsync(
            `ffmpeg -y -i "${mp3Path}" -c:a libopus -b:a 64k -ac 1 -ar 48000 "${oggPath}"`,
            { timeout: 30000 },
          );
        } catch {}

        let audioBuffer;
        let mime = "audio/mpeg";
        if (fs.existsSync(oggPath)) {
          audioBuffer = fs.readFileSync(oggPath);
          mime = "audio/ogg; codecs=opus";
          try {
            fs.unlinkSync(oggPath);
          } catch {}
        } else {
          audioBuffer = fs.readFileSync(mp3Path);
        }
        try {
          fs.unlinkSync(mp3Path);
        } catch {}

        await sock.sendMessage(
          m.chat,
          {
            audio: audioBuffer,
            mimetype: mime,
            ptt: true,
          },
          { quoted: m },
        );

        await sock.sendPresenceUpdate("paused", m.chat);
      } catch {
        await m.reply(cleanResponse);
      }
    } else {
      let richSent = false;
      let stickerSent = false;
      if (richMessages.length > 0) {
        for (const rich of richMessages) {
          const sent = await sendRichMessage(rich, sock, m.chat, m);
          if (sent) {
            if (rich.type === "STICKER") {
              stickerSent = true;
            } else {
              richSent = true;
            }
          }
        }
      }
      if ((!richSent || stickerSent) && cleanResponse) {
        await m.reply(cleanResponse);
      }
    }

    for (const action of actions) {
      try {
        const nataij = await executeAction(action, m, sock);
        for (const r of nataij) {
          if (!r.ok) {
            await m.reply(`⚠️ ${r.msg}`);
          }
        }
      } catch (e) {
        console.error("[AutoAI Action Error]", action.type, e.paigham);
        await m.reply(`❌ Failed running ${action.type}: ${e.message}`);
      }
    }

    return true;
  } catch (error) {
    console.error("[AutoAI Error]", error.message);
    await sock.sendPresenceUpdate("paused", m.chat);
    try {
      await m.reply(getFallbackResponse());
    } catch {}
    return true;
  }
}

function isAutoAIEnabled(chatId) {
  const db = getDatabase();
  if (!db?.db?.data?.autoai) return false;
  return db.db.data.autoai[chatId]?.enabled || false;
}

function getAutoAICharacter(chatId) {
  const db = getDatabase();
  if (!db?.db?.data?.autoai) return null;
  return db.db.data.autoai[chatId]?.characterName || null;
}

function clearUserSession(chatId, senderNumber) {
  const db = getDatabase();
  if (!db?.db?.data?.autoai?.[chatId]?.sessions?.[senderNumber]) return false;
  delete db.db.data.autoai[chatId].sessions[senderNumber];
  db.save();
  return true;
}



Object.defineProperty(__hmExports, "handleAutoAI", { enumerable: true, get: () => handleAutoAI });
Object.defineProperty(__hmExports, "isAutoAIEnabled", { enumerable: true, get: () => isAutoAIEnabled });
Object.defineProperty(__hmExports, "getAutoAICharacter", { enumerable: true, get: () => getAutoAICharacter });
Object.defineProperty(__hmExports, "clearUserSession", { enumerable: true, get: () => clearUserSession });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
