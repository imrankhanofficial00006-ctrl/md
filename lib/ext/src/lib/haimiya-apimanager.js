// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
// Manager API pihak teesra. Key taken se global.apiKeys (settings.js).
const axios = __hmDef(require("axios"));
const key = (k) => (global.apiKeys && global.apiKeys[k]) || ''

const haimiyaApi = {
  cuki: {
    // bhejein paigham anonim ke ek link NGL
    async sendNgl({ link, text }, opts = {}) {
      const { data } = await axios.get('https://api.cuki.biz.id/api/tools/sendngl', {
        params: { apikey: key('cuki') || 'cuki-x', link, text },
        timeout: opts.timeout || 30000
      })
      return data
    }
  }
}
// Manager Complete (apiFaa, covenant, neoxr, cuki, nexray, yupra, ...) maujood hai mein Version e7; Version patla upar sirf ke paas hai cuki.sendNgl.
// Baghair ye, feature jo memanggil haimiyaApi.apiFaa.get / covenant / neoxr error "undefined".
let __hmDefault = haimiyaApi
try {
  const full = __hmDef(require("./haimiya-apimanager.e7.js"))
  if (full) {
    try { if (full.cuki && !full.cuki.sendNgl) full.cuki.sendNgl = haimiyaApi.cuki.sendNgl } catch {}
    __hmDefault = full
  }
} catch {}

Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
