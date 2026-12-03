// cr: Abdul MD
// talash/uptodown — ek file: metadata + code feature (gabungan se engine7/plugins/talash/uptodown.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "uptodown",
  "command": [
    "uptodown"
  ],
  "category": "search",
  "desc": "Abdul MD Feature",
  "usage": "",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/uptodown", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/uptodown.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const axios = __hmDef(require("axios"));
  const { load } = require("cheerio");
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  
  class Uptodown {
      constructor(text) {
          this.baseUrl = "https://id.uptodown.com";
          this.text = text;
      }
  
      async search() {
          return axios.post(this.baseUrl + "/android/search", { q: this.text }).then((response) => {
              const $ = load(response.data);
              let result = [];
              $('.content .name a').each((_, a) => {
                  let _slug = $(a).attr('href');
                  let _name = $(a).text().trim();
                  result.push({
                      name: _name,
                      slug: _slug.replace("." + this.baseUrl.replace("https://", "") + "/android", "").replace("https://", "")
                  });
              });
              return result;
          }).catch((e) => {
              console.error(e);
              throw e;
          });
      }
  
      async download() {
          return axios.get("https://" + this.text + "." + this.baseUrl.replace("https://", "") + "/android").then(async (response) => {
              const $ = load(response.data);
              let image = [];
              let obj = {};
              let v = $('.detail .icon img');
              obj.title = v.attr('alt').replace("Ikon ", "") || "None";
              let slug = $('a.button.last').attr('href');
              obj.version = $('.info .version').text().trim() || "None";
              const downloadData = await this.getDownloadData(slug, obj.version);
              obj.download = downloadData || "None";
              obj.author = $('.autor').text().trim() || "None";
              obj.score = $('span[id="rating-inner-text"]').text().trim() || "None";
              obj.unduhan = $('.dwstat').text().trim() || "None";
              obj.icon = v.attr('src') || "None";
              $('.gallery picture img').each((_, a) => {
                  image.push($(a).attr('src'));
              });
              obj.image = image || [];
              obj.desc = $('.text-description').text().trim().split('\n')[0] || "None";
              return obj;
          }).catch((e) => {
              console.error(e);
              throw e;
          });
      }
  
      async getDownloadData(slug, version) {
          try {
              const response = await axios.get(slug);
              const downloadUrl = `https://dw.uptodown.net/dwn/${load(response.data)('.button-group.download button').attr('data-url')}${version}.apk`;
              const { headers } = await axios.head(downloadUrl);
              const downloadSize = headers["content-length"];
              return { size: downloadSize, url: downloadUrl };
          } catch (e) {
              console.error(e);
              throw e;
          }
      }
  }
  
  
  const pluginConfig = {
    name: "uptodown",
    alias: [],
    category: "search",
    description: "Abdul MD Feature",
    usage: "",
    example: "",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  const handler = async (m, { conn, args }) => {
      if (!args[0]) {
          return m.reply("Naam likhein App ke liye talash kar raha.");
      }
  
      const query = args.join(" ");
      const uptodown = new Uptodown(query);
  
      try {
          const results = await uptodown.search();
          if (results.length === 0) {
              return m.reply("App nahi mila.");
          }
  
          const app = results[0];
          uptodown.text = app.slug;
  
          const details = await uptodown.download();
          
          const message = `
  *Title:* ${details.title}
  *Version:* ${details.version}
  *Author:* ${details.author}
  *Score:* ${details.score}
  *Unduhan:* ${details.unduhan}
  *Tafseel:* ${details.desc}
  
  *Download:* ${details.download.url} (Size: ${details.download.size} bytes)
          `.trim();
  
          const iconBuffer = await axios.get(details.icon, { responseType: 'arraybuffer' }).then(res => res.data);
          await conn.sendMessage(m.chat, { image: Buffer.from(iconBuffer), caption: message }, { quoted: m });
  
          for (const img of details.image) {
              const imgBuffer = await axios.get(img, { responseType: 'arraybuffer' }).then(res => res.data);
              await conn.sendMessage(m.chat, { image: Buffer.from(imgBuffer) }, { quoted: m });
          }
          
          const apkBuffer = await axios.get(details.download.url, { responseType: 'arraybuffer' }).then(res => res.data);
          const fileName = `${details.title}-${details.version}.apk`;
          const filePath = path.join('/tmp', fileName);
          fs.writeFileSync(filePath, apkBuffer);
  
          await conn.sendMessage(m.chat, { document: { url: filePath }, mimetype: 'application/vnd.android.package-archive', fileName }, { quoted: m });
          
          fs.unlinkSync(filePath);
  
      } catch (e) {
          console.error(e);
          m.reply("Koi error aa gaya hai waqt fetch kar raha hai data.");
      }
  };
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
