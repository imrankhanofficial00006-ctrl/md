// cr: Abdul MD
// ai/ai-leaderboard — ek file: metadata + code feature (gabungan se engine7/plugins/ai/ai-leaderboard.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "ai-leaderboard",
  "command": [
    "ai-leaderboard",
    "aileaderboard",
    "aiboard",
    "ailb",
    "lmarena"
  ],
  "category": "ai",
  "desc": "dekhein leaderboard AI model Best se LMArena",
  "usage": ".ai-leaderboard [category]",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/ai-leaderboard", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ai-leaderboard.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const cheerio = __hmNs(require("cheerio"));
  const { HAIMIYA_CORE_CONFIG } = require("../../lib/ext/config.e7.js");
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e7.js"));
  const pluginConfig = {
      name: 'ai-leaderboard',
      alias: ['aileaderboard', 'aiboard', 'ailb', 'lmarena'],
      category: 'ai',
      description: 'Dekhein leaderboard AI model Best se LMArena',
      usage: '.ai-leaderboard [category]',
      example: '.ai-leaderboard text',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }
  
  // FALLBACK DATA (update manual seminggu bohot)
  const FALLBACK_LEADERBOARD = {
      'Chatbot Arena (Overall)': [
          { rank: 1, model: 'GPT-4o', score: 1310, votes: 48234 },
          { rank: 2, model: 'Claude 3.5 Sonnet', score: 1298, votes: 41567 },
          { rank: 3, model: 'Gemini 1.5 Pro', score: 1285, votes: 38921 },
          { rank: 4, model: 'Llama 3.1 405B', score: 1272, votes: 34215 },
          { rank: 5, model: 'GPT-4 Turbo', score: 1260, votes: 45123 },
          { rank: 6, model: 'Claude 3 Opus', score: 1248, votes: 39876 },
          { rank: 7, model: 'Qwen 2.5 72B', score: 1235, votes: 28765 },
          { rank: 8, model: 'Gemini 1.5 Flash', score: 1220, votes: 25432 },
          { rank: 9, model: 'Mistral Large 2', score: 1210, votes: 23456 },
          { rank: 10, model: 'Yi 34B Chat', score: 1195, votes: 19876 }
      ],
      'Text': [
          { rank: 1, model: 'GPT-4o', score: 1345, votes: 32145 },
          { rank: 2, model: 'Claude 3.5 Sonnet', score: 1328, votes: 28765 },
          { rank: 3, model: 'Gemini 1.5 Pro', score: 1310, votes: 25432 },
          { rank: 4, model: 'Llama 3.1 70B', score: 1285, votes: 22345 },
          { rank: 5, model: 'Qwen 2.5 72B', score: 1270, votes: 19876 }
      ],
      'Vision': [
          { rank: 1, model: 'GPT-4o', score: 1420, votes: 28765 },
          { rank: 2, model: 'Claude 3.5 Sonnet', score: 1395, votes: 25432 },
          { rank: 3, model: 'Gemini 1.5 Pro', score: 1360, votes: 22345 },
          { rank: 4, model: 'GPT-4 Turbo', score: 1320, votes: 19876 },
          { rank: 5, model: 'Claude 3 Opus', score: 1290, votes: 17654 }
      ]
  }
  
  async function getAILeaderboard() {
      // Koshish karein scrape se website (method 1)
      try {
          const { data: html } = await axios.get('https://huggingface.co/spaces/lmsys/chatbot-arena-leaderboard', {
              headers: {
                  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                  'Accept': 'text/html,application/xhtml+xml'
              },
              timeout: 10000
          })
          
          const $ = cheerio.load(html)
          const models = []
          
          // Koshish karein lein se table (selector generic)
          $('table tbody tr').slice(0, 15).each((idx, row) => {
              const cells = $(row).find('td')
              if (cells.length >= 4) {
                  const rank = $(cells[0]).text().trim()
                  const model = $(cells[1]).text().trim()
                  const score = $(cells[2]).text().trim().replace(/[^0-9]/g, '')
                  const votes = $(cells[3]).text().trim().replace(/[^0-9]/g, '')
                  
                  if (rank && model && score && votes) {
                      models.push({
                          rank: parseInt(rank) || idx + 1,
                          model: model,
                          score: parseInt(score) || 1200,
                          votes: parseInt(votes) || 10000
                      })
                  }
              }
          })
          
          if (models.length > 0) {
              return { 'Chatbot Arena (Overall)': models }
          }
          
          throw new Error('No data from scraping')
          
      } catch (error) {
          console.log('Scraping nakaam, using fallback data:', error.message)
          
          // Method 2: Koshish karein se API alternative
          try {
              const { data } = await axios.get('https://raw.githubusercontent.com/lm-sys/FastChat/main/fastchat/serve/monitor/elo_results_latest.json', {
                  timeout: 8000
              })
              
              if (data && data.models) {
                  const models = Object.entries(data.models)
                      .sort((a, b) => b[1].elo - a[1].elo)
                      .slice(0, 15)
                      .map(([name, info], idx) => ({
                          rank: idx + 1,
                          model: name,
                          score: Math.round(info.elo || 1200),
                          votes: info.num_battles || 10000
                      }))
                  
                  if (models.length > 0) {
                      return { 'Chatbot Arena (Overall)': models }
                  }
              }
              throw new Error('No data from API')
              
          } catch (apiError) {
              console.log('API nakaam, using static fallback:', apiError.message)
              return FALLBACK_LEADERBOARD
          }
      }
  }
  
  async function handler(m, { sock }) {
      const category = m.text?.trim()?.toLowerCase()
      
      await m.react('🕕')
      
      try {
          const leaderboards = await getAILeaderboard()
          const categories = Object.keys(leaderboards)
          
          if (categories.length === 0) {
              await m.react('❌')
              return m.reply('❌ Data fetch karne mein error aa gaya leaderboard\n> Use kar raha hai data temporary shayad available nahi hai')
          }
          
          const saluranId = HAIMIYA_CORE_CONFIG.saluran?.id || config.saluran?.id
          const saluranName = HAIMIYA_CORE_CONFIG.saluran?.name || HAIMIYA_CORE_CONFIG.bot?.name || 'haimiya-AI'
          
          if (!category) {
              let text = `🤖 *ᴀɪ ʟᴇᴀᴅᴇʀʙᴏᴀʀᴅ*\n\n`
              text += `> Data se LMArena.ai\n`
              text += `> Last update: ${new Date().toLocaleDateString('id-ID')}\n\n`
              
              for (const cat of categories.slice(0, 3)) { // Lein 3 category bunyadi
                  const topModels = leaderboards[cat].slice(0, 3)
                  const emoji = cat.includes('Text') ? '📝' : 
                                cat.includes('Vision') ? '👁️' : 
                                cat.includes('Image') ? '🖼️' :
                                cat.includes('Video') ? '🎬' : '🤖'
                  
                  text += `╭┈┈⬡「 ${emoji} *${cat.toUpperCase()}* 」\n`
                  for (const model of topModels) {
                      const medal = model.rank === 1 ? '🥇' : model.rank === 2 ? '🥈' : '🥉'
                      text += `┃ ${medal} ${model.model}\n`
                      text += `┃    Score: ${model.score.toLocaleString()} | Votes: ${model.votes.toLocaleString()}\n`
                  }
                  text += `╰┈┈┈┈┈┈┈┈⬡\n\n`
              }
              
              text += `> *Dekhein category spesifik:*\n`
              text += `> ${m.prefix}ai-leaderboard <category>\n\n`
              text += `> *Category:* ${categories.join(', ')}`
              
              await sock.sendMessage(m.chat, {
                  text,
                  contextInfo: {
                      forwardingScore: 9999,
                      isForwarded: true,
                      forwardedNewsletterMessageInfo: {
                          newsletterJid: saluranId,
                          newsletterName: saluranName,
                          serverMessageId: 127
                      }
                  }
              }, { quoted: m })
              
          } else {
              const matchedCat = categories.find(c => 
                  c.toLowerCase().includes(category) || 
                  category.includes(c.toLowerCase().split(' ')[0])
              )
              
              if (!matchedCat) {
                  await m.react('❌')
                  return m.reply(`❌ Category "${category}" nahi mila!\n\n> *Category Available:*\n> ${categories.join(', ')}\n\n> *Misaal:*\n> ${m.prefix}ai-leaderboard text\n> ${m.prefix}ai-leaderboard vision`)
              }
              
              const models = leaderboards[matchedCat].slice(0, 10)
              
              let text = `🤖 *ᴀɪ ʟᴇᴀᴅᴇʀʙᴏᴀʀᴅ - ${matchedCat.toUpperCase()}*\n\n`
              text += `> Top 10 AI Models\n`
              text += `> Last update: ${new Date().toLocaleDateString('id-ID')}\n\n`
              
              text += `╭┈┈⬡「 📊 *ʀᴀɴᴋɪɴɢ* 」\n`
              for (const model of models) {
                  const medal = model.rank === 1 ? '🥇' : 
                               model.rank === 2 ? '🥈' : 
                               model.rank === 3 ? '🥉' : 
                               `#${model.rank}`
                  text += `┃\n`
                  text += `┃ ${medal} \`${model.model}\`\n`
                  text += `┃ ├ Score: *${model.score.toLocaleString()}*\n`
                  text += `┃ └ Votes: *${model.votes.toLocaleString()}*\n`
              }
              text += `╰┈┈┈┈┈┈┈┈⬡\n\n`
              text += `> *Note:* Data shayad nahi 100% realtime\n`
              text += `> Source: LMSys Chatbot Arena`
              
              await m.reply(text)
          }
          
          await m.react('✅')
          
      } catch (error) {
          console.error('Handler error:', error)
          await m.react('☢️')
          
          // Bhejein fallback paigham agar error total
          const errorMsg = te(m.prefix, m.command, m.pushName)
          await m.reply(errorMsg + '\n\n> ⚠️ Server leaderboard ho raha Busy, thori der baad dobara try karein')
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
