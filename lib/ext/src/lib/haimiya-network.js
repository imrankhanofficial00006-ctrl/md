// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmExports = {};
const RETRYABLE_CODES = new Set([
  'EAI_AGAIN',
  'ENOTFOUND',
  'ECONNRESET',
  'ECONNREFUSED',
  'ETIMEDOUT',
  'UND_ERR_CONNECT_TIMEOUT',
  'UND_ERR_SOCKET',
]);

function isNetworkError(error) {
  if (!error) return false;
  const code = String(error.code || error.cause?.code || '').toUpperCase();
  const message = String(error.message || '').toLowerCase();
  return RETRYABLE_CODES.has(code)
    || /enotfound|eai_again|econnreset|econnrefused|etimedout|network error|fetch failed|socket hang up|connect timeout/.test(message);
}

function formatNetworkError(error, service = 'layanan eksternal') {
  if (isNetworkError(error)) {
    return `Layanan ${service} ho raha nahi sakta hai dijangkau. Meherbani kar ke dobara koshish karein kuch waqt dobara.`;
  }

  const status = error?.response?.status;
  if (status === 429) {
    return `Layanan ${service} ho raha membatasi Request. Meherbani kar ke thora intezar karein phir koshish karein dobara.`;
  }
  if (status >= 500) {
    return `Server ${service} ho raha bermasalah (${status}). Meherbani kar ke dobara koshish karein baad mein.`;
  }

  const message = String(error?.message || 'Error aa gaya hai.');
  return message.length > 180 ? `${message.slice(0, 177)}...` : message;
}

async function withNetworkRetry(task, {
  retries = 2,
  delayMs = 900,
  factor = 1.8,
  shouldRetry = isNetworkError,
} = {}) {
  let lastError;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await task(attempt);
    } catch (error) {
      lastError = error;
      const retryable = shouldRetry(error);
      if (!retryable || attempt >= retries) throw error;
      const delay = Math.round(delayMs * (factor ** attempt));
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  throw lastError || new Error('Network request nakaam');
}



Object.defineProperty(__hmExports, "isNetworkError", { enumerable: true, get: () => isNetworkError });
Object.defineProperty(__hmExports, "formatNetworkError", { enumerable: true, get: () => formatNetworkError });
Object.defineProperty(__hmExports, "withNetworkRetry", { enumerable: true, get: () => withNetworkRetry });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
