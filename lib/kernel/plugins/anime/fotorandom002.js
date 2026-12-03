// cr: Abdul MD
import { wrapPlugin } from '../../lib/engine/plugins.js'
import fs from 'fs';
import path from 'path';

const pluginConfig = {
  name: 'fotorandom002',
  alias: [],
  category: 'anime',
  description: 'Abdul MD random image 💗',
  usage: '.fotorandom',
  isEnabled: true,
  cooldown: 5
}

async function run(m, { sock }) {

const folderPath = path.join(process.cwd(), 'assets', 'foto-random')

// check karein folder
if (!fs.existsSync(folderPath)) {
    return m.reply('❌ Folder Abdul MD abhi nahi maujood hai, darling...')
}

// lein file
const files = fs.readdirSync(folderPath)

const images = files.filter(file =>
    file.endsWith('.jpg') ||
    file.endsWith('.jpeg') ||
    file.endsWith('.png') ||
    file.endsWith('.webp')
)

// agar khali
if (images.length === 0) {
    return m.reply('📂 Photo Abdul MD abhi bhi khali... main toh kesepian 😢')
}

// random file
const randomFile = images[Math.floor(Math.random() * images.length)]
const filePath = path.join(folderPath, randomFile)

// 💗 caption random
const captions = [
"Darling… kamu manggil aku? 😈",
"Main sirf ke paas hai aap loh 💕",
"Mat dekhein doosra ya… main jealous 😠",
"Ara ara~ aap pasand main ya? 😏",
"Main khoobsurat aaj na? 💗",
"Aap nahi bakal ninggalin main na...? 🥺",
"Kalo kamu pergi… aku marah 😈🔥"
]

const randomCaption = captions[Math.floor(Math.random() * captions.length)]

// 💫 react pehle taake Alive
await m.react('💗')

// bhejein
await sock.sendMessage(m.chat, {
image: fs.readFileSync(filePath),
caption: `╭━━━〔 💗 PHOTO RANDOM 💗 〕━━━⬣
┃
┃ ${randomCaption}
┃
┃ 📸 File : ${randomFile}
┃ 💞 Mode : Waifu Chalu hai
┃
╰━━━━━━━━━━━━━━━━━━⬣`
}, { quoted: m })

}

const handler = wrapPlugin(pluginConfig, (m, ctx) => run(m, { ...ctx, conn: ctx.sock, usedPrefix: ctx.prefix, args: m.args || [] }))

handler.limit = true

export default handler
