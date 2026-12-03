// cr: Abdul MD
// ───────── bratgura ─────────
// Dipecah se plugins/sticker/brat.js (pehle digabung ke sath feature doosra mein ek file)

import axios from 'axios'
import { config, wrapPlugin, oneCommand } from '../../lib/engine/plugins.js'
import { createCanvas, loadImage } from '@napi-rs/canvas'
import { createRequire } from 'node:module'

const _bratgura = (() => {
const require = createRequire(import.meta.url);
const { createCanvas, loadImage } = require('@napi-rs/canvas')
const axios = require('axios')
const pluginConfig = {
    name: 'bratgura',
    alias: [],
    category: 'sticker',
    description: 'Bana raha sticker anime chibi ke sath text brat style',
    usage: '.bratanime4 <text>',
    example: '.bratanime4 Kal cenin',
    cooldown: 10,
    energi: 1,
    isEnabled: true
}

function getWrappedLines(ctx, text, maxWidth) {
    const words = text.split(' ')
    const lines = []
    let currentLine = ''

    for (const word of words) {
        if (ctx.measureText(word).width > maxWidth) {
            if (currentLine) { lines.push(currentLine); currentLine = '' }
            let charLine = ''
            for (const char of word) {
                if (ctx.measureText(charLine + char).width > maxWidth) {
                    lines.push(charLine)
                    charLine = char
                } else {
                    charLine += char
                }
            }
            if (charLine) currentLine = charLine
        } else {
            const test = currentLine ? `${currentLine} ${word}` : word
            if (ctx.measureText(test).width > maxWidth && currentLine) {
                lines.push(currentLine)
                currentLine = word
            } else {
                currentLine = test
            }
        }
    }
    if (currentLine) lines.push(currentLine)
    return lines
}

async function handler(m, { sock }) {
    const text = m.args.join(' ')
    if (!text) {
        return m.reply(`*ʙʀᴀᴛᴀɴɪᴍᴇ4 sᴛɪᴄᴋᴇʀ*\n\n> Text likhein\n\n\`Misaal: ${m.prefix}bratanime4 Kal cenin\``)
    }

    m.react('🕕')

    try {
        const bgUrls = [
            'https://files.catbox.moe/m9teca.jpg',
            'https://litter.catbox.moe/akn5gg.jpg',
            'https://tmpfiles.org/dl/wvwAALkspgUu/file.jpg',
            'https://gofile.io/d/s5gzIu',
            'https://put.icu/s/l9b7k5sm.png',
            'https://c.termai.cc/i132/s2x.png'
        ]

        let bgImage = null
        for (const url of bgUrls) {
            try {
                const response = await axios.get(url, { responseType: 'arraybuffer', timeout: 8000 })
                bgImage = await loadImage(Buffer.from(response.data))
                break
            } catch (e) {
                console.warn(`Bratanime4: Nakaam load se ${url}, trying link agla / Next...`)
            }
        }

        if (!bgImage) throw new Error('Sab link tasveer nakaam loaded')

        const canvas = createCanvas(bgImage.width, bgImage.height)
        const ctx = canvas.getContext('2d')

        ctx.drawImage(bgImage, 0, 0)

        const W = bgImage.width
        const H = bgImage.height

        const textAreaX = Math.floor(W * 0.55)
        const textAreaY = Math.floor(H * 0.08)
        const textAreaW = Math.floor(W * 0.42)
        const textAreaH = Math.floor(H * 0.80)

        const padding = 10

        let fontSize = 80
        let lines = []

        while (fontSize >= 12) {
            ctx.font = `bold ${fontSize}px Arial`
            lines = getWrappedLines(ctx, text, textAreaW - padding * 2)
            const lineHeight = fontSize * 1.2
            const totalH = lines.length * lineHeight
            if (totalH <= textAreaH - padding * 2) break
            fontSize -= 2
        }

        const lineHeight = fontSize * 1.2
        const totalTextH = lines.length * lineHeight

        const startY = textAreaY + padding + (textAreaH - totalTextH) / 2 + fontSize
        const centerX = textAreaX + (textAreaW / 2)

        ctx.font = `bold ${fontSize}px Arial`
        ctx.fillStyle = '#000000'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'alphabetic'

        lines.forEach((line, i) => {
            ctx.fillText(line, centerX, startY + i * lineHeight)
        })

        const buffer = canvas.toBuffer('image/jpeg')

        await sock.sendImageAsSticker(m.chat, buffer, m, {
            packname: config.sticker.packname,
            author: config.sticker.author
        })

        m.react('✅')
    } catch (err) {
        console.error('Bratanime4 error:', err)
        m.react('❌')
        m.reply('❌ Failed! Create nahi ho saka sticker bratanime4, thori der baad dobara try karein.\n> ' + err.message)
    }
}

const __plugin = wrapPlugin(pluginConfig, handler)

  return __plugin
})()

_bratgura.tags = ['sticker']   // category menu (pehle se mergePlugins)

// ek command = naam file
_bratgura.limit = true
export default oneCommand(_bratgura, 'bratgura')
