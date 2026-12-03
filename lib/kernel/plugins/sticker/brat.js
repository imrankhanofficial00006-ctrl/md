// cr: Abdul MD
// ───────── brat ─────────
// Dipecah se plugins/sticker/brat.js (pehle digabung ke sath feature doosra mein ek file)

import { config, te, wrapPlugin, oneCommand } from '../../lib/engine/plugins.js'
import { getAssetBuffer } from '../../lib/engine/plugins.js'
import { isIosId, chatIsIos } from '../../lib/platform/wa.js'

const _brat = (() => {
const pluginConfig = {
  name: "brat",
  alias: ["bratimg"],
  category: "sticker",
  description: "Menu variant brat aur generator sticker brat",
  usage: ".brat | .bratimg <text>",
  example: ".bratimg Hai tamam",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 10,
  energi: 1,
  isEnabled: true,
};

// List variant brat ke liye Button Options (dikelompokkan per section list)
const BRAT_SECTIONS = [
  {
    title: "Brat Tasveer",
    rows: [
      { command: "bratimg", title: "Brat Default", description: "Sticker brat Version normal" },
      { command: "bratgreen", title: "Brat Green", description: "Variant brat Color Green" },
      { command: "bratcewek", title: "Brat Ladki", description: "Variant brat ladki" },
      { command: "brathd", title: "Brat HD", description: "Variant brat HD" },
    ],
  },
  {
    title: "Brat Video",
    rows: [
      { command: "bratvid", title: "Brat Video", description: "Sticker brat animated" },
      { command: "bratvid2", title: "Brat Video V2", description: "Sticker brat video v2" },
      { command: "bratgojovid", title: "Brat Gojo Video", description: "Variant brat Gojo video" },
      { command: "bratvermeilvid", title: "Brat Vermeil Video", description: "Variant brat Vermeil video" },
    ],
  },
  {
    title: "Brat Character (1)",
    rows: [
      { command: "bratgojo", title: "Brat Gojo", description: "Variant brat Gojo" },
      { command: "bratvermeil", title: "Brat Vermeil", description: "Variant brat Vermeil" },
      { command: "bratanime", title: "Brat Anime", description: "Brat Version anime" },
      { command: "bratgura", title: "Brat Gura", description: "Brat anime chibi" },
      { command: "bratbahlil", title: "Brat Bahlil", description: "Brat Version Bahlil" },
      { command: "bratpatrick", title: "Brat Patrick", description: "Brat Version Patrick" },
      { command: "bratsquidward", title: "Brat Squidward", description: "Brat Version Squidward" },
    ],
  },
  {
    title: "Brat Character (2)",
    rows: [
      { command: "bratwhite", title: "Brat White", description: "Brat Version White" },
      { command: "bratchika", title: "Brat Chika", description: "Brat Version Chika" },
      { command: "bratkobato", title: "Brat Kobato", description: "Brat Version Kobato" },
      { command: "bratmenhera", title: "Brat Menhera", description: "Brat Version Menhera" },
      { command: "bratnezuko", title: "Brat Nezuko", description: "Brat Version Nezuko" },
      { command: "bratqiqi", title: "Brat Qiqi", description: "Brat Version Qiqi" },
      { command: "bratruromiya", title: "Brat Ruromiya", description: "Brat Version Ruromiya" },
      { command: "bratumaru", title: "Brat Umaru", description: "Brat Version Umaru" },
    ],
  },
];

const isIosMessage = (m) => isIosId(m.key?.id) || (!m.isGroup && chatIsIos(m.chat));

// Text Reserve (istemal hota hai agar Button nakaam bheja gaya)
function bratMenuText(m, text) {
  const list = BRAT_SECTIONS.flatMap((sec) => sec.rows)
    .map((item) => `-▢ ${m.prefix}${item.command} _(${item.description})_`)
    .join("\n");

  return (
    "🌿 *aap chahte hain ke liye brat yak, meherbani kar ke select karein variant brat neeche*\n\n" +
    list +
    `\n\nMisaal: ${m.prefix}bratimg ${text || "Hai tamam"}`
  );
}

async function sendBratMenu(m, sock, text) {
  const p = m.prefix;
  const arg = text ? ` ${text}` : "";
  const logo = getAssetBuffer("logo");
  const body =
    "🌿 *Chahte hain use karein Feature brat kaunsa?*\n\n" +
    (text
      ? `Text aap: _${text}_\n\nSelect karein variant ke zariye Button neeche 👇`
      : `Aap abhi nahi likh raha hai text. Type karein *${p}brat <text>* phir chunein variant, ya chunein variant phir likhein teksnya.\n\nMisaal: ${p}brat Hai sab`);
  const footer = global.namebot || "Brat Maker";

  try {
    if (isIosMessage(m)) {
      // iPhone sirf merender Button reply/url/copy/call, toh bhejein Version Compact + list text
      return await sock.sendButtons(
        m.chat,
        {
          ...(logo ? { image: logo } : {}),
          text: bratMenuText(m, text),
          footer,
          mentions: [m.sender],
          buttons: [
            { type: "reply", text: "Brat Default", id: `${p}bratimg${arg}` },
            { type: "reply", text: "Brat Green", id: `${p}bratgreen${arg}` },
            { type: "reply", text: "Brat Video", id: `${p}bratvid${arg}` },
          ],
        },
        { quoted: m },
      );
    }

    return await sock.sendButtons(
      m.chat,
      {
        ...(logo ? { image: logo } : {}),
        text: body,
        footer,
        mentions: [m.sender],
        buttons: [
          {
            type: "list",
            text: "Chunein Brat",
            sections: BRAT_SECTIONS.map((sec) => ({
              title: sec.title,
              rows: sec.rows.map((item) => ({
                title: item.title,
                description: item.description,
                id: `${p}${item.command}${arg}`,
              })),
            })),
          },
        ],
      },
      { quoted: m },
    );
  } catch (err) {
    console.error("[brat] Button nakaam, bhejein text normal:", err.stack || err);
    const caption = bratMenuText(m, text);
    if (logo) return sock.sendMessage(m.chat, { image: logo, caption }, { quoted: m });
    return sock.sendMessage(m.chat, { text: caption }, { quoted: m });
  }
}

async function handler(m, { sock }) {
  const text = m.text;
  const command = String(m.command || "").toLowerCase();

  if (command === "brat") {
    await sendBratMenu(m, sock, text);
    return;
  }

  if (!text) {
    return m.reply(
      `🖼️ *ʙʀᴀᴛ ɪᴍᴀɢᴇ*\n\n> Text likhein\n\n\`Misaal: ${m.prefix}bratimg Hai sab\``,
    );
  }

  m.react("🕕");

  try {
    await sock.sendImageAsSticker(m.chat, `https://api.nexray.eu.cc/maker/brat?text=${encodeURIComponent(text)}`, m, {
      packname: config.sticker.packname,
      author: config.sticker.author,
    });

    m.react("✅");
  } catch (error) {
    m.react("☢");
    m.reply(te(m.prefix, m.command, m.pushName));
  }
}

const __plugin = wrapPlugin(pluginConfig, handler)

  return __plugin
})()

_brat.tags = ['sticker']   // category menu (pehle se mergePlugins)

// ek command = naam file; command doosra toh sub-command
_brat.limit = true
export default oneCommand(_brat, 'brat')
