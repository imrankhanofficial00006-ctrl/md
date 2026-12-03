// cr: Abdul MD
// ───────── qc ─────────
// Dipecah se plugins/sticker/maker.js (pehle digabung ke sath feature doosra mein ek file)

import axios from 'axios'
import { config, te, wrapPlugin, oneCommand } from '../../lib/engine/plugins.js'
import { getAssetBuffer } from '../../lib/engine/plugins.js'
import { isIosId, chatIsIos } from '../../lib/platform/wa.js'

const _qc = (() => {
const pluginConfig = {
    name: 'qc',
    alias: [],
    category: 'sticker',
    description: 'Bana raha sticker quote chat, type karein text phir chunein Color ke zariye Button',
    usage: '.qc <text> (phir chunein Color ke zariye Button) | .qc <warna> <text>',
    example: '.qc Hai sab kuch!',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true
}

const COLORS = {
    pink: '#f68ac9',
    blue: '#6cace4',
    red: '#f44336',
    green: '#4caf50',
    yellow: '#ffeb3b',
    purple: '#9c27b0',
    darkblue: '#0d47a1',
    lightblue: '#03a9f4',
    ash: '#9e9e9e',
    orange: '#ff9800',
    black: '#000000',
    white: '#ffffff',
    teal: '#008080',
    lightpink: '#FFC0CB',
    chocolate: '#A52A2A',
    salmon: '#FFA07A',
    magenta: '#FF00FF',
    tan: '#D2B48C',
    wheat: '#F5DEB3',
    deeppink: '#FF1493',
    fire: '#B22222',
    skyblue: '#00BFFF',
    brightskyblue: '#1E90FF',
    hotpink: '#FF69B4',
    lightskyblue: '#87CEEB',
    seagreen: '#20B2AA',
    darkred: '#8B0000',
    orangered: '#FF4500',
    cyan: '#48D1CC',
    violet: '#BA55D3',
    mossgreen: '#00FF7F',
    darkgreen: '#008000',
    navyblue: '#191970',
    darkorange: '#FF8C00',
    darkpurple: '#9400D3',
    fuchsia: '#FF00FF',
    darkmagenta: '#8B008B',
    darkgray: '#2F4F4F',
    peachpuff: '#FFDAB9',
    darkishgreen: '#BDB76B',
    darkishred: '#DC143C',
    goldenrod: '#DAA520',
    darkishgray: '#696969',
    darkishpurple: '#483D8B',
    gold: '#FFD700',
    silver: '#C0C0C0'
}

const DEFAULT_PP = 'https://files.catbox.moe/nwvkbt.png'

async function getProfilePicture(sock, jid) {
    try {
        return await sock.profilePictureUrl(jid, 'image')
    } catch {
        return DEFAULT_PP
    }
}

// Pengelompokan Color ke liye Button list (naam zaroori hai maujood hai mein COLORS)
const COLOR_SECTIONS = [
    { title: 'Populer', names: ['pink', 'blue', 'red', 'green', 'yellow', 'purple', 'orange', 'black', 'white'] },
    { title: 'Pastel & Roshan', names: ['lightpink', 'hotpink', 'deeppink', 'salmon', 'peachpuff', 'wheat', 'tan', 'lightblue', 'lightskyblue', 'skyblue', 'cyan', 'seagreen', 'mossgreen', 'violet', 'gold', 'silver'] },
    { title: 'Andhera & Tegas', names: ['darkblue', 'brightskyblue', 'navyblue', 'darkgreen', 'darkishgreen', 'darkred', 'darkishred', 'fire', 'orangered', 'darkorange', 'goldenrod', 'chocolate', 'darkpurple', 'darkishpurple', 'darkmagenta', 'magenta', 'fuchsia', 'teal', 'ash', 'darkgray', 'darkishgray'] }
]

const titleCase = (name) => name.replace(/^./, c => c.toUpperCase())
const isIosMessage = (m) => isIosId(m.key?.id) || (!m.isGroup && chatIsIos(m.chat))
const isColor = (name) => Object.prototype.hasOwnProperty.call(COLORS, String(name || '').toLowerCase())

// Text Reserve (istemal hota hai agar Button nakaam bheja gaya / iPhone)
function qcMenuText(m, text) {
    const list = COLOR_SECTIONS.map(sec => `*${sec.title}*\n${sec.names.join(', ')}`).join('\n\n')
    return (
        `💬 *Quote Sticker*\n\nText aap: _${text}_\n\n` +
        `Chunein Color ke sath typing kar rahe hain:\n*${m.prefix}qc <warna> ${text}*\n\n${list}`
    )
}

// Bhejein Button chunein Color; id Button = ".qc <warna> <text>"
async function sendColorMenu(m, sock, text) {
    const p = m.prefix
    const logo = getAssetBuffer('logo')
    const footer = global.namebot || 'Quote Maker'
    const pick = (name) => ({ type: 'reply', text: titleCase(name), id: `${p}qc ${name} ${text}` })

    try {
        if (isIosMessage(m)) {
            // iPhone sirf merender Button reply/url/copy/call: dikhayein 3 Color populer + list text
            return await sock.sendButtons(m.chat, {
                ...(logo ? { image: logo } : {}),
                text: qcMenuText(m, text),
                footer,
                mentions: [m.sender],
                buttons: ['pink', 'blue', 'black'].map(pick)
            }, { quoted: m })
        }

        return await sock.sendButtons(m.chat, {
            ...(logo ? { image: logo } : {}),
            text: `💬 *Chahte hain Color kya ke liye quote-?*\n\nText aap: _${text}_\n\nSelect karein Color ke zariye Button neeche 👇`,
            footer,
            mentions: [m.sender],
            buttons: [{
                type: 'list',
                text: 'Chunein Color',
                sections: COLOR_SECTIONS.map(sec => ({
                    title: sec.title,
                    rows: sec.names.map(name => ({
                        title: titleCase(name),
                        description: COLORS[name],
                        id: `${p}qc ${name} ${text}`
                    }))
                }))
            }]
        }, { quoted: m })
    } catch (err) {
        console.error('[qc] Button nakaam, bhejein text normal:', err.stack || err)
        return m.reply(qcMenuText(m, text))
    }
}

async function handler(m, { sock }) {
    const args = m.args || []
    const quotedText = m.quoted ? (m.quoted.text || m.quoted.body || '') : ''

    // .qc <warna> <text> (ya reply paigham + .qc <warna>): seedha banayein, ye bhi jo bheja gaya Button Color
    const hasColor = args.length > 0 && isColor(args[0])
    const color = hasColor ? args[0].toLowerCase() : ''
    const message = (hasColor ? args.slice(1).join(' ') : args.join(' ')).trim() || quotedText.trim()

    if (!message) {
        return m.reply(
            `💬 *ǫᴜᴏᴛᴇ sᴛɪᴄᴋᴇʀ*\n\n` +
            `╭┈┈⬡「 📋 *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ* 」\n` +
            `┃ ◦ \`${m.prefix}qc <text>\` phir chunein Color ke zariye Button\n` +
            `┃ ◦ Paigham ko reply karein + \`${m.prefix}qc\`\n` +
            `┃ ◦ Seedha: \`${m.prefix}qc <warna> <text>\`\n` +
            `╰┈┈⬡\n\n` +
            `> Misaal: \`${m.prefix}qc Hai sab kuch!\``
        )
    }

    if (message.length > 80) {
        return m.reply(`❌ *ᴇʀʀᴏʀ*\n\n> Max 80 Character! (Waqt ye: ${message.length})`)
    }

    // abhi nahi chunein Color -> dikhayein Button chunein Color
    if (!hasColor) return sendColorMenu(m, sock, message)

    const backgroundColor = COLORS[color]
    m.react('🕕')

    try {
        const username = m.pushName || 'User'
        const avatar = await getProfilePicture(sock, m.sender)

        const json = {
        "messages": [
            {
            "from": {
                "id": Math.floor(Math.random() * 10),
                "first_name": username,
                "last_name": "",
                "name": "",
                "photo": {
                "url": avatar
                }
            },
            "text": message,
            "entities": [],
            "avatar": true,
            "media": {
                "url": ""
            },
            "mediaType": "",
            "replyMessage": {
                "name": "",
                "text": "",
                "entities": [],
                "chatId": Math.floor(Math.random() * 10)
            }
            }
        ],
        "backgroundColor": backgroundColor,
        "width": 512,
        "height": 512,
        "scale": 2,
        "type": "quote",
        "format": "png",
        "emojiStyle": "apple"
        }

        const response = await axios.post('https://brat.siputzx.my.id/quoted', json, {
            timeout: 60000,
            responseType: 'arraybuffer'
        })

        const buffer = Buffer.from(response.data, 'base64')

        await sock.sendImageAsSticker(m.chat, buffer, m, {
            packname: config.sticker?.packname || 'Bot',
            author: config.sticker?.author || 'Bot'
        })

        m.react('✅')
    } catch (error) {
        m.react('☢')
        m.reply(te(m.prefix, m.command, m.pushName))
    }
}

const __plugin = wrapPlugin(pluginConfig, handler)

  return __plugin
})()

_qc.tags = ['sticker']   // category menu (pehle se mergePlugins)

// ek command = naam file
_qc.limit = true
export default oneCommand(_qc, 'qc')
