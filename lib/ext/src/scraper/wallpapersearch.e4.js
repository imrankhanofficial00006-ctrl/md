// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
const __hmExports = {};
const cheerio = __hmNs(require("cheerio"));
const axios = __hmDef(require("axios"));
async function wallpaperScraper(query) {
  try {
    const url = `https://www.wallpaperflare.com/search?wallpaper=${encodeURIComponent(query)}`

    const { data } = await axios.get(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
      }
    })

    const $ = cheerio.load(data)
    const results = []

    $('li[itemprop="associatedMedia"]').each((_, el) => {
      const title = $(el)
        .find('figcaption[itemprop="caption description"]')
        .text()
        .trim()

      const image = $(el).find("img").attr("data-src")
      const page = $(el).find('a[itemprop="url"]').attr("href")
      const resolution = $(el).find(".res").text().trim()

      if (image && page) {
        results.push({
          title,
          resolution,
          image,
          page: `https://www.wallpaperflare.com${page}`
        })
      }
    })

    if (!results.length) {
      return {
        success: false,
        message: "Nahi mila wallpaper"
      }
    }

    return {
      success: true,
      total: results.length,
      results
    }

  } catch (error) {
    return {
      success: false,
      error: error.message
    }
  }
}

const __hmDefault = wallpaperScraper
Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
