// cr: Abdul MD
// ───────── tiktokchat ─────────
// Plugin canvas: tiktokchat (ek command)

import axios from 'axios'
import fs from 'fs'
import https from 'https'
import http from 'http'
import FormData from 'form-data'
import { createCanvas, loadImage, GlobalFonts } from '@napi-rs/canvas'
import { writeFile, mkdir } from 'fs/promises'
import { existsSync, unlinkSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { te, wrapPlugin, mergePlugins } from '../../lib/engine/plugins.js'
import { oneCommand } from '../../lib/engine/plugins.js'

// ── tiktokchat ──
const _tiktokchat = (() => {
const pluginConfig = {
  name: "tiktokchat",
  alias: [],
  category: "canvas",
  description: "Bana raha fake chat TikTok se avatar aap",
  usage: ".tiktokchat username | paigham (reply tasveer)",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 2,
  isEnabled: true,
};

async function handler(m, { sock, text }) {
  const isImage = m.isImage || (m.quoted && m.quoted.type === "imageMessage");

  if (!isImage || !text || !text.includes("|")) {
    let help = `💬 *TIKTOK CHAT CANVAS*\n\n`
    help += `Feature ye istemal hota hai ke liye bana raha desain chat Fake bergaya TikTok jo estetis!\n\n`
    help += `*Use karne ka tareeqa:*\n`
    help += `- Photo bhejein Profile (avatar) ke sath caption *${m.prefix}tiktokchat username | paigham aap*\n`
    help += `- Ya reply karein (reply) Profile Photo ke sath paigham *${m.prefix}tiktokchat username | paigham aap*\n\n`
    help += `*Misaal:* ${m.prefix}tiktokchat Zann | Salam, din ye bright ya!`
    return m.reply(help);
  }

  await m.react("🕕");

  try {
    let [username, ...msgParts] = text.split("|");
    username = username.trim();
    const message = msgParts.join("|").trim();

    let buffer;
    if (m.quoted && m.quoted.isMedia) {
      buffer = await m.quoted.download();
    } else if (m.isMedia) {
      buffer = await m.download();
    }

    if (!buffer) {
      await m.react("❌");
      return m.reply(`Sorry, System nakaam download kar raha tasveer avatar jo aap dein.`);
    }

    const form = new FormData();
    form.append("username", username);
    form.append("text", message);
    form.append("avatar", buffer, { filename: "avatar.jpg", contentType: "image/jpeg" });

    const response = await axios.post("https://my.izuka-api.xyz/api/canvas/tiktok-chat", form, {
      headers: form.getHeaders(),
      responseType: "arraybuffer",
      timeout: 60000
    });

    await sock.sendMessage(m.chat, { image: Buffer.from(response.data) }, { quoted: m });
    await m.react("✅");
  } catch (error) {
    console.error("[TIKTOKCHAT Plugin Error]", error);
    await m.react("❌");
    m.reply(`Sorry, nakaam bana raha canvas TikTok Chat baar ye. Koshish karein dobara kuch waqt.`);
  }
}

  return wrapPlugin(pluginConfig, handler)
})()

const __plugin = mergePlugins(
    'canvas',
    _tiktokchat
)

// ek command = naam file; command purana toh sub-command
__plugin.limit = true
export default oneCommand(__plugin, 'tiktokchat')
