// cr: Abdul MD
// maker/appmaker — ek file: metadata + code feature (gabungan se engine7/plugins/maker/appmaker.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "web2apk",
  "command": [
    "web2apk",
    "appmaker",
    "makeapk",
    "tobuildapk"
  ],
  "category": "maker",
  "desc": "Change URL Website ban gaya App Android (.apk)",
  "usage": ".web2apk NamaApp | URL | Email (reply karein Photo ke liye icon/splash)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 30,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/appmaker", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/appmaker.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  /*
    @ Base: https://create.appmaker.xyz/
    @ Author: Abdul MD
    @ Note: Change website url to .apk application
  */
  
  const axios = __hmDef(require("axios"));
  const FormData = __hmDef(require("form-data"));
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  
  const appmaker = {
    defaultHeaders: {
      'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Mobile Safari/537.36',
      'Accept': 'application/json, text/plain, */*',
      'Accept-Encoding': 'gzip, deflate, br, zstd',
      'sec-ch-ua-platform': '"Android"',
      'sec-ch-ua': '"Not;A=Brand";v="99", "Google Chrome";v="139", "Chromium";v="139"',
      'dnt': '1',
      'sec-ch-ua-mobile': '?1',
      'origin': 'https://create.appmaker.xyz',
      'sec-fetch-site': 'same-site',
      'sec-fetch-mode': 'cors',
      'sec-fetch-dest': 'empty',
      'referer': 'https://create.appmaker.xyz/',
      'accept-language': 'id,en-US;q=0.9,en;q=0.8,ja;q=0.7',
      'priority': 'u=1, i'
    },
  
    createApp: async (url, email) => {
      try {
        const data = JSON.stringify({ url, email });
        const config = {
          method: 'POST',
          url: 'https://standalone-app-api.appmaker.xyz/webapp/build',
          headers: {
            ...appmaker.defaultHeaders,
            'Content-Type': 'application/json;charset=UTF-8'
          },
          data: data
        };
  
        const response = await axios.request(config);
        return response.data;
      } catch (e) {
        throw e;
      }
    },
  
    uploadFileBuffer: async (buffer, filename, appId) => {
      try {
        const data = new FormData();
        data.append('file', buffer, { filename });
        data.append('id', appId);
  
        const config = {
          method: 'POST',
          url: 'https://standalone-app-api.appmaker.xyz/webapp/build/file-upload',
          headers: {
            ...appmaker.defaultHeaders,
            ...data.getHeaders()
          },
          data: data
        };
  
        const response = await axios.request(config);
        return response.data;
      } catch (e) {
        throw e;
      }
    },
  
    buildApp: async (appConfig) => {
      try {
        const data = JSON.stringify(appConfig);
        const config = {
          method: 'POST',
          url: 'https://standalone-app-api.appmaker.xyz/webapp/build/build',
          headers: {
            ...appmaker.defaultHeaders,
            'Content-Type': 'application/json;charset=UTF-8'
          },
          data: data
        };
  
        const response = await axios.request(config);
        return response.data;
      } catch (e) {
        throw e;
      }
    },
  
    checkStatus: async (appId) => {
      try {
        const config = {
          method: 'GET',
          url: `https://standalone-app-api.appmaker.xyz/webapp/build/status?appId=${appId}`,
          headers: {
            ...appmaker.defaultHeaders
          }
        };
  
        const response = await axios.request(config);
        return response.data;
      } catch (e) {
        throw e;
      }
    },
  
    getDownloadUrl: async (appId) => {
      try {
        const config = {
          method: 'GET',
          url: `https://standalone-app-api.appmaker.xyz/webapp/complete/download?appId=${appId}`,
          headers: appmaker.defaultHeaders
        };
  
        const response = await axios.request(config);
        return response.data;
      } catch (e) {
        throw e;
      }
    },
  
    create: async (url, email, appName, iconBuffer, splashBuffer, options = {}) => {
      try {
        const createResult = await appmaker.createApp(url, email);
        const appId = createResult.body.appId;
  
        const iconUpload = await appmaker.uploadFileBuffer(iconBuffer, 'icon.jpeg', appId);
        const appIconUrl = iconUpload.cloudStoragePublicUrl;
  
        const splashUpload = await appmaker.uploadFileBuffer(splashBuffer, 'splash.jpeg', appId);
        const splashIconUrl = splashUpload.cloudStoragePublicUrl;
  
        const appConfig = {
          appId: appId,
          appIcon: appIconUrl,
          appName: appName,
          isPaymentInProgress: false,
          enableShowToolBar: options.enableShowToolBar !== undefined ? options.enableShowToolBar : true,
          toolbarColor: options.toolbarColor || "#03A9F4",
          toolbarTitleColor: options.toolbarTitleColor || "#FFFFFF",
          splashIcon: splashIconUrl,
          ...options
        };
  
        await appmaker.buildApp(appConfig);
  
        let status;
        let attempts = 0;
        const maxAttempts = 30;
  
        do {
          await new Promise(resolve => setTimeout(resolve, 10000));
          status = await appmaker.checkStatus(appId);
          attempts++;
  
          if (status.body?.status === 'success') {
            break;
          } else if (status.body?.status === 'failed') {
            throw new Error('App build nakaam server par Appmaker');
          }
        } while (attempts < maxAttempts && status.body?.status !== 'success');
  
        if (attempts >= maxAttempts) {
          throw new Error('Build timeout - melebihi limit waqt intezar karein');
        }
  
        const downloadInfo = await appmaker.getDownloadUrl(appId);
  
        return {
          appId: appId,
          appName: downloadInfo.body.appName,
          packageName: downloadInfo.body.package_name,
          downloadUrl: downloadInfo.body.buildFile,
          aabFile: downloadInfo.body.aabFile,
          appIcon: downloadInfo.body.appIcon
        };
  
      } catch (e) {
        console.error('[AppMaker Error]', e);
        throw e;
      }
    }
  };
  
  function checkImageMedia(msg) {
    if (!msg) return false;
    if (msg.isImage) return true;
    const rawMsg = msg.message || msg.msg || msg;
    const mimetype = msg.mimetype || rawMsg?.mimetype || rawMsg?.documentMessage?.mimetype || rawMsg?.imageMessage?.mimetype || "";
    return mimetype.startsWith("image/");
  }
  
  const pluginConfig = {
    name: 'web2apk',
    alias: ['appmaker', 'makeapk', 'tobuildapk'],
    category: 'maker',
    description: 'Change URL Website ban gaya App Android (.apk)',
    usage: '.web2apk NamaApp | URL | Email (reply karein Photo ke liye icon/splash)',
    example: '.web2apk KitsuLabs | https://www.kitsulabs.xyz | user@gmail.com',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 30,
    energi: 2,
    isEnabled: true
  };
  
  async function handler(m, { sock, text, command, prefix }) {
    const isDirectImage = checkImageMedia(m);
    const isQuotedImage = m.quoted ? checkImageMedia(m.quoted) : false;
    const targetMsg = isQuotedImage ? m.quoted : (isDirectImage ? m : null);
  
    const pfx = prefix || m.prefix || '.';
  
    if (!text) {
      if (m.react) await m.react('❌');
      return m.reply(
        `*Format Ghalat!*\n\n` +
        `Meherbani kar ke reply/reply karein tasveer (ke liye Icon & Splash Screen) ke sath caption:\n` +
        `\`${pfx}${command} NamaApp | URL | Email\`\n\n` +
        `*Contoh:*\n` +
        `\`${pfx}${command} KitsuLabs | https://www.kitsulabs.xyz | mymail@gmail.com\``
      );
    }
  
    const [appName, webUrl, userEmail] = text.split('|').map(s => s?.trim());
  
    if (!appName || !webUrl || !userEmail) {
      if (m.react) await m.react('❌');
      return m.reply(
        `*Format Kam Complete!*\n\n` +
        `Make sure karein use kar raha hai pemisah Line straight (|) taur par Complete.\n` +
        `\`${pfx}${command} NamaApp | URL | Email\``
      );
    }
  
    if (!webUrl.startsWith('http://') && !webUrl.startsWith('https://')) {
      if (m.react) await m.react('❌');
      return m.reply('❌ URL Website zaroori hai diawali `http://` ya `https://`');
    }
  
    if (!targetMsg) {
      if (m.react) await m.react('❌');
      return m.reply('❌ Meherbani kar ke sertakan/reply karein Photo jo hoga banaya gaya Icon & Splash Screen App!');
    }
  
    if (m.react) await m.react('⏳');
    await m.reply('⏳ *Processing ho rahi hai Creation APK...*\n\n> Process ye eating Time taqreeban 1-3 minute. Please bersabar!');
  
    try {
      let imgBuffer;
      if (targetMsg.download) {
        imgBuffer = await targetMsg.download().catch(async () => sock?.downloadMediaMessage(targetMsg));
      } else {
        imgBuffer = await sock?.downloadMediaMessage(targetMsg);
      }
  
      if (!imgBuffer) {
        if (m.react) await m.react('❌');
        return m.reply('❌ Nakaam download kar raha tasveer ikon.');
      }
  
      const res = await appmaker.create(webUrl, userEmail, appName, imgBuffer, imgBuffer);
  
      if (m.react) await m.react('✅');
  
      const caption = 
        `🚀 *WEB2APK CONVERTER Kamyab*\n\n` +
        `📱 *Naam App:* ${res.appName}\n` +
        `📦 *Package Name:* \`${res.packageName}\`\n` +
        `🆔 *App ID:* \`${res.appId}\`\n\n` +
        `🔗 *Link Download APK:*\n${res.downloadUrl}`;
  
      await m.reply(caption);
  
    } catch (error) {
      console.error('AppMaker Plugin Error:', error);
      if (m.react) await m.react('❌');
      await m.reply('❌ *FAILED! CREATE NAHI HO SAKA APK*\n\n> ' + error.message);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
