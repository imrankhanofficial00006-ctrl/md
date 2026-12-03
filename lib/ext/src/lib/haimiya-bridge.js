// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
// Compatibility bridge: feature port Abdul MD mandatory walking upar core Abdul MD.
const { getDatabase } = require("./haimiya-database.e4.js");
const { "f": httpRequest } = require("./haimiya-http.js");
const { fetchJson, randomInt, md5 } = require("./haimiya-utils.e7.js");
const { sendText } = require("./haimiya-message.js");
const { haimiyaApiManager } = require("./haimiya-apimanager.e7.js");
const config = __hmDef(require("../../config.e7.js"));



async function riooJson(url, options = {}) {
  const { method = "GET", headers = {}, body = null, timeout } = options;
  if (timeout) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const response = await fetch(url, {
        method,
        headers,
        body,
        signal: controller.signal,
      });
      return await response.json();
    } finally {
      clearTimeout(timer);
    }
  }
  return fetchJson(url, options.fetchOptions || {});
}

Object.defineProperty(__hmExports, "getDatabase", { enumerable: true, get: () => getDatabase });
Object.defineProperty(__hmExports, "httpRequest", { enumerable: true, get: () => httpRequest });
Object.defineProperty(__hmExports, "fetchJson", { enumerable: true, get: () => fetchJson });
Object.defineProperty(__hmExports, "randomInt", { enumerable: true, get: () => randomInt });
Object.defineProperty(__hmExports, "md5", { enumerable: true, get: () => md5 });
Object.defineProperty(__hmExports, "sendText", { enumerable: true, get: () => sendText });
Object.defineProperty(__hmExports, "haimiyaApiManager", { enumerable: true, get: () => haimiyaApiManager });
Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => config });
Object.defineProperty(__hmExports, "riooJson", { enumerable: true, get: () => riooJson });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
