// cr: Abdul MD
// internet/fdroid — ek file: metadata + code feature (gabungan se engine7/plugins/internet/fdroid.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "fdroid",
  "command": [
    "fdroid",
    "fdroidsearch",
    "fdroiddl",
    "fdroidapp"
  ],
  "category": "tools",
  "desc": "search karein aur hasil karein link Download App open-source se F-Droid",
  "usage": ".fdroid <nama_aplikasi>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/internet").split('\\').join('/')
module.exports = __hm.plugin("internet/fdroid", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fdroid.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  /***
    @ Base: https://f-droid.org/
    @ Author: Abdul MD
    @ Note: Search, detail, and download apps from F-Droid
  ***/
  
  const axios = __hmDef(require("axios"));
  const cheerio = __hmNs(require("cheerio"));
  
  const CONFIG = {
      HEADERS: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
          'Accept-Language': 'id,en-US;q=0.9,en;q=0.8'
      }
  };
  
  const fdroid = {
      search: async (query) => {
          try {
              const url = `https://search.f-droid.org/?q=${encodeURIComponent(query)}&lang=id`;
              const response = await axios.get(url, { headers: CONFIG.HEADERS });
              const html = response.data;
              const $ = cheerio.load(html);
              const apps = [];
  
              $('a.package-header').each((index, element) => {
                  const appName = $(element).find('h4.package-name').text().trim();
                  const appDesc = $(element).find('span.package-summary').text().trim();
                  const appLink = $(element).attr('href');
                  const appIcon = $(element).find('img.package-icon').attr('src');
                  const appLicense = $(element).find('span.package-license').text().trim();
  
                  if (appName && appLink) {
                      apps.push({
                          name: appName,
                          description: appDesc,
                          link: appLink,
                          icon: appIcon,
                          license: appLicense
                      });
                  }
              });
  
              return {
                  success: true,
                  data: apps
              };
          } catch (error) {
              return {
                  success: false,
                  error: error.response?.statusText || error.message
              };
          }
      },
  
      detail: async (url) => {
          try {
              const response = await axios.get(url, { headers: CONFIG.HEADERS });
              const html = response.data;
              const $ = cheerio.load(html);
              
              const versionElement = $('li.package-version#latest').length > 0 
                  ? $('li.package-version#latest') 
                  : $('li.package-version').first();
                  
              const versionText = versionElement.find('.package-version-header').text().trim();
              const versionMatch = versionText.match(/Versi\s+([\d.]+)/i) || versionText.match(/Version\s+([\d.]+)/i);
  
              const appDetails = {
                  version: versionMatch ? versionMatch[1] : (versionText.replace(/[^0-9.]/g, '').split(/\s+/)[0] || '-'),
                  addedOn: versionElement.find('.package-version-header').text().match(/(?:Ditambahkan pada|Added on)\s+(.+)/i)?.[1]?.trim() || null,
                  requirement: versionElement.find('.package-version-requirement').text().trim() || null,
                  sourceLink: versionElement.find('.package-version-source a').attr('href') || null,
                  permissions: versionElement.find('.package-version-permissions .no-permissions').text().trim() || 'Permissions not listed',
                  downloadLink: versionElement.find('.package-version-download a').attr('href') || null,
                  apkSize: versionElement.find('.package-version-download').contents().filter(function() {
                      return this.nodeType === 3;
                  }).text().trim().split('|')[0].trim() || null
              };
  
              return {
                  success: true,
                  data: appDetails
              };
          } catch (error) {
              return {
                  success: false,
                  error: error.response?.statusText || error.message
              };
          }
      }
  };
  
  const pluginConfig = {
      name: 'fdroid',
      alias: ['fdroidsearch', 'fdroiddl', 'fdroidapp'],
      category: 'tools',
      description: 'Talash karein aur hasil karein link Download App open-source se F-Droid',
      usage: '.fdroid <nama_aplikasi>',
      example: '.fdroid termux',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 1,
      isEnabled: true
  };
  
  async function handler(m, { sock, text, command, prefix }) {
      const pfx = prefix || m.prefix || '.';
  
      if (!text) {
          if (m.react) await m.react('❌');
          return m.reply(
              `*Format Ghalat!*\n\n` +
              `Istemal karein command neeche diye gaye:\n` +
              `\`${pfx}${command} <naam aplikasi>\`\n\n` +
              `*Contoh:*\n` +
              `\`${pfx}${command} termux\``
          );
      }
  
      if (m.react) await m.react('⏳');
  
      try {
          const searchRes = await fdroid.search(text);
  
          if (!searchRes.success || !searchRes.data || searchRes.data.length === 0) {
              if (m.react) await m.react('❌');
              return m.reply(`❌ App "*${text}*" nahi mila di F-Droid.`);
          }
  
          const app = searchRes.data[0];
          const detailRes = await fdroid.detail(app.link);
  
          if (!detailRes.success || !detailRes.data) {
              if (m.react) await m.react('❌');
              return m.reply(`❌ Nakaam fetch kar raha hai detail App "*${app.name}*".`);
          }
  
          const details = detailRes.data;
  
          if (m.react) await m.react('✅');
  
          let caption = `🤖 *F-DROID APP DOWNLOADER*\n\n`;
          caption += `📦 *Naam App:* ${app.name}\n`;
          caption += `📝 *Tafseel:* ${app.description || '-'}\n`;
          caption += `🔖 *Lisensi:* ${app.license || '-'}\n`;
          caption += `📌 *Version:* ${details.version}\n`;
          if (details.apkSize) caption += `⚖️ *Size:* ${details.apkSize}\n`;
          if (details.requirement) caption += `📲 *Persyaratan:* ${details.requirement}\n`;
          if (details.addedOn) caption += `📅 *Rilis/Update:* ${details.addedOn}\n`;
          if (details.sourceLink) caption += `🌐 *Source Code:* ${details.sourceLink}\n`;
          caption += `\n🔗 *Link Download APK:*\n${details.downloadLink || app.link}`;
  
          if (app.icon) {
              await sock.sendMessage(m.chat, {
                  image: { url: app.icon },
                  caption: caption
              }, { quoted: m });
          } else {
              await m.reply(caption);
          }
  
      } catch (error) {
          console.error('F-Droid Plugin Error:', error);
          if (m.react) await m.react('❌');
          await m.reply('❌ *FAILED*\n\n> ' + error.message);
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
