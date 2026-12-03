// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmExports = {};
// Istemal hota hai plugin qwa sirf agar sock.store maujood hai (Abdul MD nahi memakainya), toh sirf passthrough.
async function serialize(sock, msg) { return msg }
const __hmDefault = serialize

Object.defineProperty(__hmExports, "serialize", { enumerable: true, get: () => serialize });
Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
