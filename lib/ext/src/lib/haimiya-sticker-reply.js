// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmExports = {};
// Optional sticker-reply hook. Kept deliberately safe: when no dedicated
// sticker-reply engine is configured, returning false lets normal command
// process ho raha hai continue baghair throwing an import/runtime error.
async function handleStickerReply() {
  return false;
}

Object.defineProperty(__hmExports, "handleStickerReply", { enumerable: true, get: () => handleStickerReply });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
