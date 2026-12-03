// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const axios = __hmDef(require("axios"));
const config = __hmDef(require("../../config.e8.js"));

const BASE_URL = config.austinpay?.baseUrl || "https://austinstore.id";
const API_KEY = config.austinpay?.apiKey || "";

function client() {
  return axios.create({
    baseURL: BASE_URL,
    timeout: 15000,
    headers: {
      "Content-Type": "application/json",
      "X-API-Key": API_KEY,
    },
    // bug fix: sama jaise kasus Dongtube — mat biarkan axios seedha
    // throw generic "Request nakaam with status code 4xx" baghair paigham asli
    // se AustinPay (aam taur par maujood hai field "paigham" jo explaining sebabnya,
    // mis. amount bahar limit, IP abhi nahi mein-whitelist, wagera).
    validateStatus: () => true,
  });
}

function extractErrorMessage(status, data, fallback) {
  if (data && typeof data === "object") {
    if (data.message) return `${data.message} (HTTP ${status})`;
    if (data.error) return `${data.error} (HTTP ${status})`;
  }
  if (typeof data === "string" && data.trim()) {
    return `${data.trim().slice(0, 200)} (HTTP ${status})`;
  }
  return `${fallback} (HTTP ${status})`;
}

/** Info Account + Balance wallet AustinPay. */
async function getAccount() {
  if (!API_KEY) throw new Error("austinpay.apiKey abhi nahi filled mein config.js");
  const { status, data } = await client().get("/api/account");
  if (status !== 200 || !data?.success) {
    throw new Error(extractErrorMessage(status, data, "Failed! Fetch nahi ho saka info Account AustinPay"));
  }
  return data.user;
}

async function getBalance() {
  const user = await getAccount();
  return user?.wallet?.balance ?? null;
}

/**
 * Banayein QRIS deposit naya.
 * bug fix: path pehle wala "/api/v1/deposit/create" — endpoint sahi wala
 * nahi use karein "/v1/" (dekhein dokumentasi austinstore.id/api-docs).
 * @param {number} amount - nominal pehle fee
 * @returns {Promise<{transactionId:string, amount:number, fee:number, qrString:string, qrImage:string, expiredAt:string, status:string}>}
 */
async function createDeposit(amount) {
  if (!API_KEY) throw new Error("austinpay.apiKey abhi nahi filled mein config.js");

  const { status, data } = await client().post("/api/deposit/create", { amount });

  if (status !== 200 || !data?.success || !data?.deposit) {
    throw new Error(extractErrorMessage(status, data, "Failed! Create nahi ho saka QRIS deposit AustinPay"));
  }

  const d = data.deposit;
  return {
    transactionId: d.transaction_id,
    // "amount" mein response AustinPay ho chuka Included fee + unique_code —
    // itulah nominal pas jo zaroori hai paid via QR (dekhein note mein docs).
    amount: d.amount,
    fee: d.fee,
    uniqueCode: d.unique_code,
    qrString: d.qr_string,
    qrImage: d.qr_image, // ho chuka berupa data URL base64 seedha se AustinPay
    expiredAt: d.expired_at,
    status: d.status,
  };
}

/**
 * Check karein status deposit. Interval polling Min 5 second (dibatasi ki taraf se gateway).
 * bug fix: path pehle wala "/api/v1/deposit/check/:id" — endpoint sahi wala
 * nahi use karein "/v1/".
 * @param {string} transactionId
 * @returns {Promise<{status:'paid'|'pending'|'expired', message:string}>}
 */
async function checkDeposit(transactionId) {
  if (!API_KEY) throw new Error("austinpay.apiKey abhi nahi filled mein config.js");

  const { status: httpStatus, data } = await client().get(
    `/api/deposit/check/${transactionId}`,
  );

  if (httpStatus !== 200 || !data?.success) {
    throw new Error(extractErrorMessage(httpStatus, data, "Failed check karein status deposit AustinPay"));
  }
  return { status: data.status, message: data.message };
}

/** Cancel karein deposit jo abhi bhi pending. */
async function cancelDeposit(transactionId) {
  if (!API_KEY) throw new Error("austinpay.apiKey abhi nahi filled mein config.js");

  const { status: httpStatus, data } = await client().post(
    `/api/deposit/cancel/${transactionId}`,
  );

  if (httpStatus !== 200 || !data?.success) {
    throw new Error(extractErrorMessage(httpStatus, data, "Failed cancel kar raha hai deposit AustinPay"));
  }
  return data;
}

Object.defineProperty(__hmExports, "getAccount", { enumerable: true, get: () => getAccount });
Object.defineProperty(__hmExports, "getBalance", { enumerable: true, get: () => getBalance });
Object.defineProperty(__hmExports, "createDeposit", { enumerable: true, get: () => createDeposit });
Object.defineProperty(__hmExports, "checkDeposit", { enumerable: true, get: () => checkDeposit });
Object.defineProperty(__hmExports, "cancelDeposit", { enumerable: true, get: () => cancelDeposit });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
