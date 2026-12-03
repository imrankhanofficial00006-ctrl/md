// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const moment = __hmDef(require("moment-timezone"));
const TIMEZONE = 'Asia/Jakarta'

moment.locale('id')

function now() {
    return moment.tz(TIMEZONE)
}

function formatTime(format = 'HH:mm:ss') {
    return moment.tz(TIMEZONE).format(format)
}

function formatDate(format = 'DD-MM-YYYY') {
    return moment.tz(TIMEZONE).format(format)
}

function formatDateTime(format = 'DD-MM-YYYY HH:mm:ss') {
    return moment.tz(TIMEZONE).format(format)
}

function formatFull(format = 'dddd, DD MMMM YYYY HH:mm:ss') {
    return moment.tz(TIMEZONE).format(format)
}

function getHour() {
    return parseInt(moment.tz(TIMEZONE).format('HH'), 10)
}

function getMinute() {
    return parseInt(moment.tz(TIMEZONE).format('mm'), 10)
}

function getCurrentTimeString() {
    return moment.tz(TIMEZONE).format('HH:mm')
}

function fromTimestamp(timestamp, format = 'DD-MM-YYYY HH:mm:ss') {
    return moment(timestamp).tz(TIMEZONE).format(format)
}

function getLocalDateObject() {
    return moment.tz(TIMEZONE).toDate()
}


Object.defineProperty(__hmExports, "now", { enumerable: true, get: () => now });
Object.defineProperty(__hmExports, "formatTime", { enumerable: true, get: () => formatTime });
Object.defineProperty(__hmExports, "formatDate", { enumerable: true, get: () => formatDate });
Object.defineProperty(__hmExports, "formatDateTime", { enumerable: true, get: () => formatDateTime });
Object.defineProperty(__hmExports, "formatFull", { enumerable: true, get: () => formatFull });
Object.defineProperty(__hmExports, "getHour", { enumerable: true, get: () => getHour });
Object.defineProperty(__hmExports, "getMinute", { enumerable: true, get: () => getMinute });
Object.defineProperty(__hmExports, "getCurrentTimeString", { enumerable: true, get: () => getCurrentTimeString });
Object.defineProperty(__hmExports, "fromTimestamp", { enumerable: true, get: () => fromTimestamp });
Object.defineProperty(__hmExports, "getLocalDateObject", { enumerable: true, get: () => getLocalDateObject });
Object.defineProperty(__hmExports, "TIMEZONE", { enumerable: true, get: () => TIMEZONE });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
