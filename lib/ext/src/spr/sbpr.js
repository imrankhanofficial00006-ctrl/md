// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmExports = {};
// Bridge ke lib/privrelay.js (module relay privat Abdul MD)
const { createRequire } = require("node:module");
const m = require('../../../../lib/privrelay.js')
const sendBatchPrivateRelay = m.sendBatchPrivateRelay
const sendBatchPrivateRelayUnified = m.sendBatchPrivateRelayUnified

Object.defineProperty(__hmExports, "sendBatchPrivateRelay", { enumerable: true, get: () => sendBatchPrivateRelay });
Object.defineProperty(__hmExports, "sendBatchPrivateRelayUnified", { enumerable: true, get: () => sendBatchPrivateRelayUnified });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
