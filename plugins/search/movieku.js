// cr: Abdul MD
// talash/movieku — ek file: metadata + code feature (gabungan se engine3/plugins/talash/movieku.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "movieku",
  "command": [
    "movieku",
    "carifilm",
    "carimovie"
  ],
  "category": "search",
  "desc": "search karein aur show karein Info film Complete se Movieku beserta link Download mein berbagai quality",
  "usage": ".movieku <judul film>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/movieku", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/movieku.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const cheerio = __hmNs(require("cheerio"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
      name: "movieku",
      alias: ["movie", "film", "carifilm", "carimovie"],
      category: "search",
      description: "Talash karein aur dikhayein maloomat film Complete se Movieku beserta link Download mein berbagai quality",
      usage: ".movieku <unwan film>",
      example: ".movieku avengers",
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }
  
  async function searchMovies(query) {
      const res = await axios.post(
          "https://movieku.rest/wp-admin/admin-ajax.php",
          `action=ts_ac_do_search&ts_ac_query=${encodeURIComponent(query)}`,
          {
              headers: {
                  "Content-Type": "application/x-www-form-urlencoded",
                  "X-Requested-With": "XMLHttpRequest"
              },
              timeout: 30000
          }
      )
      return res.data?.post?.[0]?.all || []
  }
  
  async function getMovieDetail(movieUrl) {
      const res = await axios.get(movieUrl, { timeout: 30000 })
      const $ = cheerio.load(res.data)
  
      const title = $("h1").first().text().trim()
      const synopsis = $(".entry-content p").first().text().trim()
      const poster = $('img[src*="wp-content/uploads"]').first().attr("src")
  
      const detail = {}
      $("ul li").each((_, el) => {
          const text = $(el).text().trim()
          if (text.startsWith("Genre:")) detail.genre = $(el).find("a").map((_, a) => $(a).text()).get().join(", ")
          if (text.startsWith("Release:")) detail.release = text.replace("Release:", "").trim()
          if (text.startsWith("Duration:")) detail.duration = text.replace("Duration:", "").trim()
          if (text.startsWith("Director:")) detail.director = $(el).find("a").first().text().trim()
          if (text.startsWith("Country:")) detail.country = $(el).find("a").first().text().trim()
          if (text.startsWith("Quality:")) detail.quality = text.replace("Quality:", "").trim()
          if (text.startsWith("Score:")) detail.score = text.replace("Score:", "").trim()
          if (text.startsWith("Rating:")) detail.rating = text.replace("Rating:", "").trim()
          if (text.startsWith("Stars:")) detail.stars = $(el).find("a").map((_, a) => $(a).text()).get().join(", ")
      })
  
      const stream = $('a[href*="abyssplayer"]').first().attr("href") || null
  
      const downloads = {}
      $("strong").each((_, el) => {
          const label = $(el).text().trim()
          if (["1080p", "720p", "480p", "360p"].includes(label)) {
              downloads[label] = {}
              $(el).parent().find("a").each((_, a) => {
                  downloads[label][$(a).text().trim()] = $(a).attr("href")
              })
          }
      })
  
      return { title, poster, synopsis, ...detail, stream, downloads }
  }
  
  function formatDownloads(downloads) {
      if (!downloads || Object.keys(downloads).length === 0) return ""
      let txt = `\n🔽 *LINK DOWNLOAD*\n\n`
      const qualities = ["1080p", "720p", "480p", "360p"]
      for (const q of qualities) {
          if (!downloads[q]) continue
          const links = Object.entries(downloads[q])
          if (links.length === 0) continue
          txt += `📀 *${q}*\n`
          for (const [server, url] of links) {
              txt += `- ${server}: ${url}\n`
          }
          txt += `\n`
      }
      return txt
  }
  
  async function handler(m, { sock }) {
      const query = m.text?.trim()
  
      if (!query) {
          return m.reply(
              `🎬 *MOVIEKU*\n\n` +
              `Feature ye helping aap talash kar raha maloomat Complete ke bare mein film se database Movieku, Included sinopsis, detail film, aur link download mein berbagai quality resolusi\n\n` +
              `*Istemal ka tareeqa:*\n` +
              `> \`${m.prefix}movieku <unwan film>\`\n\n` +
              `*Contoh:*\n` +
              `> \`${m.prefix}movieku avengers\`\n` +
              `> \`${m.prefix}movieku one piece\`\n\n` +
              `_Hasil talash hoga show kar raha hai film jo sab se relevan ke sath unwan jo aap cari_`
          )
      }
  
      m.react("🔍")
  
      try {
          const movies = await searchMovies(query)
  
          if (!movies || movies.length === 0) {
              m.react("❌")
              return m.reply(`❌ Film ke sath Word key *${query}* nahi mila, koshish karein istemal karein unwan jo zyada spesifik ya`)
          }
  
          const movie = movies[0]
          const detail = await getMovieDetail(movie.post_link)
  
          let txt = `🎬 *${detail.title || movie.post_title || query.toUpperCase()}*\n\n`
  
          if (detail.synopsis) {
              const synopsisText = detail.synopsis.length > 500
                  ? detail.synopsis.substring(0, 497) + "..."
                  : detail.synopsis
              txt += `📝 *Sinopsis:*\n${synopsisText}\n\n`
          }
  
          txt += `📋 *DETAIL FILM*\n\n`
          if (detail.genre) txt += `🎭 Genre: *${detail.genre}*\n`
          if (detail.release) txt += `📅 Rilis: *${detail.release}*\n`
          if (detail.duration) txt += `⏱️ Duration: *${detail.duration}*\n`
          if (detail.quality) txt += `📺 Quality: *${detail.quality}*\n`
          if (detail.country) txt += `🌍 Country: *${detail.country}*\n`
          if (detail.director) txt += `🎬 Sutradara: *${detail.director}*\n`
          if (detail.rating) txt += `⭐ Rating: *${detail.rating}*\n`
          if (detail.score) txt += `📊 Score: *${detail.score}*\n`
          if (detail.stars) txt += `🌟 Pemeran: *${detail.stars}*\n`
  
          if (detail.stream) {
              txt += `\n▶️ *Streaming:* ${detail.stream}\n`
          }
  
          txt += formatDownloads(detail.downloads)
  
          txt += `🔗 ${movie.post_link}`
  
          m.react("✅")
  
          const poster = detail.poster || movie.post_image
          if (poster) {
              await sock.sendMessage(m.chat, {
                  image: { url: poster },
                  caption: txt
              }, { quoted: m })
          } else {
              await m.reply(txt)
          }
  
          if (movies.length > 1) {
              let listTxt = `🎬 *Nateeja BAQI*\n\n`
              listTxt += `Mila *${movies.length}* film jo cocok ke sath pencarianmu, neeche diye gaye list lengkapnya:\n\n`
              const maxShow = Math.min(movies.length, 10)
              for (let i = 1; i < maxShow; i++) {
                  listTxt += `- *${movies[i].post_title}*\n  > ${movies[i].post_link}\n\n`
              }
              if (movies.length > 10) {
                  listTxt += `_...aur ${movies.length - 10} film lainnya_`
              }
              await m.reply(listTxt.trim())
          }
  
      } catch (error) {
          m.react("☢")
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
