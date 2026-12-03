// cr: Abdul MD
import { rbRun, rbRegister } from '../../lib/engine/plugins.js'

// ───────── logika feature (pehle wala mein lib/) ─────────
const libs = {
    "googleimage": async ({ rbLib }) => {
      const axios = (__m => __m.default ?? __m)((await import('axios')))
      const cheerio = (await import('cheerio'))

      async function googleImageSearch(query) {
        try {
          const url = `https://www.google.com/search?q=${encodeURIComponent(query)}&tbm=isch`
          const { data } = await axios.get(url, {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
            },
            timeout: 10000
          })
          const results = []
          const regex = /\["(https:\/\/[^"]+)",\d+,\d+\]/g
          let match
          while ((match = regex.exec(data)) !== null) {
            const imgUrl = match[1]
            if (imgUrl.endsWith('.jpg') || imgUrl.endsWith('.png') || imgUrl.endsWith('.jpeg')) {
              results.push({ url: imgUrl, title: query })
            }
          }
          if (results.length === 0) {
            const $ = cheerio.load(data)
            $('img').each((i, el) => {
              const src = $(el).attr('src')
              if (src && src.startsWith('http')) {
                results.push({ url: src, title: query })
              }
            })
          }
          return results
        } catch {
          return []
        }
      }

      const __default = { googleImageSearch }
      return { googleImageSearch, default: __default }
    }
}

const feature = async ({ rbG, rbLib }) => {
  const { prepareWAMessageMedia } = (await import('@whiskeysockets/baileys'))
  const { googleImageSearch } = (await rbLib('googleimage'))
  const { Carousel } = (await rbLib('helperbails'))

  const handler = async (m, { conn, sock, text, usedPrefix, command, reply }) => {
      const client = conn || sock || rbG.mainSock || rbG.conn;

      if (!text) {
          return reply(
              `🔍 *Google Image Talash*\n\n` +
              `Type karein Word key tasveer jo chahte hain searched, pyaara~\n\n` +
              `*Misaal:* \`${usedPrefix + command} Cat persia\`\n` +
              `*Misaal:* \`${usedPrefix + command} cyber city wallpaper\``
          );
      }

      await client.sendMessage(m.chat, { react: { text: '⏳', key: m.key } });

      try {
          const results = await googleImageSearch(text.trim());

          if (!results || results.length === 0) {
              await client.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
              return reply(`❌ Tasveer nahi mila ke liye talash *"${text}"*, koshish karein Word key doosra ya pyaara~`);
          }

          // Batasi Max 7 Card ke liye carousel agar halka & responsif
          const displayItems = results.slice(0, 7);

          const cardPromises = displayItems.map(async (item, index) => {
              try {
                  const media = await prepareWAMessageMedia(
                      { image: { url: item.url } },
                      { upload: client.waUploadToServer }
                  );

                  const cardTitle = item.title && item.title.trim() ? item.title.trim() : text;
                  const cleanTitle = cardTitle.length > 50 ? cardTitle.substring(0, 47) + '...' : cardTitle;

                  return {
                      body: {
                          text: `🔍 *Query:* ${text}\n` +
                              `🖼️ *Unwan:* ${cleanTitle}\n` +
                              `🌐 *Source:* ${item.source ? new URL(item.source).hostname : 'Google'}`
                      },
                      footer: {
                          text: `© ${rbG.namaBot || `${global.namebot}`} • Google Image`
                      },
                      header: {
                          title: `📸 Tasveer ${index + 1}/${displayItems.length}`,
                          hasMediaAttachment: true,
                          imageMessage: media.imageMessage
                      },
                      nativeFlowMessage: {
                          buttons: [{
                              name: 'cta_url',
                              buttonParamsJson: JSON.stringify({
                                  display_text: '🌐 Open karein Source Image',
                                  url: item.source || item.url
                              })
                          }]
                      }
                  };
              } catch (e) {
                  return null;
              }
          });

          const cards = (await Promise.all(cardPromises)).filter(Boolean);

          if (false) {
              const carousel = new Carousel(client)
                  .setBody(`*Nateeja GOOGLE IMAGE Talash*\n\nFound *${cards.length}* tasveer ke liye *"${text}"*.\nSwipe karein ke side ke liye dekh raha hai Options baqi ya pyaara~ ⏩`)
                  .setFooter(`© ${rbG.namaBot || `${global.namebot}`} • Google Image Talash`);

              for (const card of cards) {
                  carousel.addCard(card);
              }

              await carousel.send(m.chat, { quoted: m });
              await client.sendMessage(m.chat, { react: { text: '✅', key: m.key } });
          } else {
              // Fallback agar media prepare carousel nakaam, bhejein seedha 1 tasveer bunyadi
              const firstItem = displayItems[0];
              await client.sendMessage(m.chat, {
                  image: { url: firstItem.url },
                  caption: `*Google Image Talash*\n\n🔍 *Query:* ${text}\n🖼️ *Unwan:* ${firstItem.title}\n🌐 *Source:* ${firstItem.source}`
              }, { quoted: m });
              await client.sendMessage(m.chat, { react: { text: '✅', key: m.key } });
          }
      } catch (err) {
          console.error('[GOOGLE IMAGE Talash ERROR]:', err);
          await client.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
          return reply(`❌ Koi error aa gaya hai waqt talash kar raha tasveer: ${err.message}`);
      }
  };

  handler.help = ['gimage <query>']
  handler.tags = ['search']
  handler.command = ['gimage']
  handler.limit = true;
  handler.register = true;
  return handler
}

rbRegister("search/gimage", feature, libs)

let handler = (m, ctx) => rbRun("search/gimage", m, ctx)

handler.command = ['gimage']
handler.help = ["gimage <query>", "googleimage <query>"]
handler.tags = ['search']

export default handler
