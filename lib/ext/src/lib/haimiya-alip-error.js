// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmExports = {};


const ERROR_MAP = {
  400: {
    label: "invalid_request",
    hint: "Format parameter nahi Complete, Type data galat, ya Link valid nahi hai.",
  },
  401: {
    label: "authentication_error",
    hint: "Token Bearer key galat, Expired, ya registered nahi hai. Check karein config.alipshop.apiKey.",
  },
  403: {
    label: "smm_disabled / plan_required",
    hint: "Layanan ho raha turned OFF global ki taraf se admin, ya Rent API AM Aapne abhi nahi Active/Expired.",
  },
  404: {
    label: "not_found",
    hint: "ID layanan SMM nahi mila, ya order ID valid nahi hai.",
  },
  502: {
    label: "upstream_error",
    hint: "Server pusat provider ho raha bermasalah ya response Failed mein-parsing. Thori der baad dobara try karein.",
  },
};

/**
 * Format Message error Alip Shop API toh Text Ready send karein ke WA.
 * @param {import('axios').AxiosError} error
 * @returns {string}
 */
function formatAlipError(error) {
  if (!error.response) {
    return "❌ Failed Connected server par Alip Shop. Check karein Connection internet server bot.";
  }

  const status = error.response.status;
  const apiMessage = error.response.data?.message || error.response.data?.reason;
  const known = ERROR_MAP[status];

  let text = `❌ *API Error (${status})*`;
  if (known) text += ` — \`${known.label}\``;
  text += `\n`;

  if (apiMessage) {
    text += `${apiMessage}`;
  } else if (known) {
    text += `${known.hint}`;
  }

  return text;
}

Object.defineProperty(__hmExports, "formatAlipError", { enumerable: true, get: () => formatAlipError });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
