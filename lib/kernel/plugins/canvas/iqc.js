// cr: Abdul MD
// ───────── iqc ─────────
// Plugin canvas: iqc (ek command)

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

// ── iqc ──
const _iqc = (() => {
const pluginConfig = {
    name: "iqc",
    alias: [],
    category: "canvas",
    description: "Bana raha Fake Quote iOS style taur par instan.",
    usage: ".iqc [text/reply]",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 2,
    isEnabled: true,
};

async function handler(m, { sock, text }) {
    try {
        const targetText = text || (m.quoted && m.quoted.text ? m.quoted.text : "");

        if (!targetText) {
            let help = `💬 *Feature FAKE QUOTE iOS*\n\n`
            help += `Feature ye istemal hota hai ke liye bana raha tasveer quote elegan bergaya iOS ke sath bohat tez.\n\n`
            help += `*Use karne ka tareeqa:*\n`
            help += `- Type karein *${m.prefix}iqc <text aap>*\n`
            help += `- Ya aap sakta hai reply kar raha hai (reply) paigham text shakhs doosra ke sath command *${m.prefix}iqc*\n\n`
            help += `_Pesan wo hoga khud-ba-khud tabdeel kiya gaya ban gaya quote awesome!_`
            return m.reply(help)
        }

        await m.react('🕕');

        const apiUrl = `https://my.izuka-api.xyz/api/canvas/iqc?text=${encodeURIComponent(targetText)}`

        await sock.sendMessage(m.chat, { image: { url: apiUrl } }, { quoted: m });

        await m.react('✅');
    } catch (error) {
        console.error("[IQC Plugin Error]", error)
        await m.react('❌')
        m.reply(`Sorry, koi error aa gaya hai waqt trying bana raha tasveer quote. Meherbani kar ke dobara koshish karein kuch waqt.`)
    }
}

  return wrapPlugin(pluginConfig, handler)
})()

const __plugin = mergePlugins(
    'canvas',
    _iqc
)

// ek command = naam file; command purana toh sub-command
__plugin.limit = true
export default oneCommand(__plugin, 'iqc')
