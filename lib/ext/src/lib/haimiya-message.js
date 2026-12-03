// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const { generateWAMessageFromContent, proto } = require("@whiskeysockets/baileys");
const fs = __hmDef(require("fs"));
const path = __hmDef(require("path"));
const { saluranCtx } = require("./haimiya-context.e7.js");
const { fetchBuffer, getMimeType } = require("./haimiya-utils.e7.js");
/**
 * @typedef {Object} MessageOptions
 * @property {Object} [quoted] - Message ke liye mein-quote
 * @property {boolean} [ephemeral] - Message ephemeral
 * @property {string[]} [mentions] - Array JID ke liye mention
 */

/**
 * @typedef {Object} ButtonData
 * @property {string} text - Text button
 * @property {string} id - ID button
 */

/**
 * @typedef {Object} ListSection
 * @property {string} title - Title section
 * @property {Array<{title: string, rowId: string, description?: string}>} rows - Array rows
 */

/**
 * Send karein Message text
 * @param {Object} sock - Socket connection
 * @param {string} jid - JID Destination
 * @param {string} text - Text ke liye sent
 * @param {MessageOptions} [options={}] - Option Message
 * @returns {Promise<Object>} Sent message
 * @example
 * await sendText(sock, jid, 'Hello World!', { quoted: m });
 */
async function sendText(sock, jid, text, options = {}) {
  return sock.sendMessage(
    jid,
    {
      text,
      mentions: options.mentions || [],
    },
    {
      quoted: options.quoted,
      ephemeralExpiration: options.ephemeral ? 86400 : undefined,
    },
  );
}

/**
 * Send karein Message ke sath reply
 * @param {Object} sock - Socket connection
 * @param {string} jid - JID Destination
 * @param {string} text - Text ke liye sent
 * @param {Object} quoted - Message jo mein-reply
 * @returns {Promise<Object>} Sent message
 */
async function sendReply(sock, jid, text, quoted) {
  return sendText(sock, jid, text, { quoted });
}

/**
 * Send karein Image
 * @param {Object} sock - Socket connection
 * @param {string} jid - JID Destination
 * @param {Buffer|string} image - Buffer Image ya URL
 * @param {string} [caption=''] - Caption Image
 * @param {MessageOptions} [options={}] - Option Message
 * @returns {Promise<Object>} Sent message
 * @example
 * await sendImage(sock, jid, imageBuffer, 'Caption here', { quoted: m });
 * await sendImage(sock, jid, 'https://example.com/image.png');
 */
async function sendImage(sock, jid, image, caption = "", options = {}) {
  let buffer;

  if (typeof image === "string") {
    if (image.startsWith("http")) {
      buffer = await fetchBuffer(image);
    } else if (fs.existsSync(image)) {
      buffer = fs.readFileSync(image);
    } else {
      throw new Error("Ghalat image source");
    }
  } else {
    buffer = image;
  }

  return sock.sendMessage(
    jid,
    {
      image: buffer,
      caption,
      mentions: options.mentions || [],
    },
    {
      quoted: options.quoted,
      ephemeralExpiration: options.ephemeral ? 86400 : undefined,
    },
  );
}

/**
 * Send karein video
 * @param {Object} sock - Socket connection
 * @param {string} jid - JID Destination
 * @param {Buffer|string} video - Buffer video ya URL
 * @param {string} [caption=''] - Caption video
 * @param {MessageOptions} [options={}] - Option Message
 * @returns {Promise<Object>} Sent message
 */
async function sendVideo(sock, jid, video, caption = "", options = {}) {
  let buffer;

  if (typeof video === "string") {
    if (video.startsWith("http")) {
      buffer = await fetchBuffer(video);
    } else if (fs.existsSync(video)) {
      buffer = fs.readFileSync(video);
    } else {
      throw new Error("Ghalat video source");
    }
  } else {
    buffer = video;
  }

  return sock.sendMessage(
    jid,
    {
      video: buffer,
      caption,
      mentions: options.mentions || [],
    },
    {
      quoted: options.quoted,
      ephemeralExpiration: options.ephemeral ? 86400 : undefined,
    },
  );
}

/**
 * Send karein audio
 * @param {Object} sock - Socket connection
 * @param {string} jid - JID Destination
 * @param {Buffer|string} audio - Buffer audio ya URL
 * @param {boolean} [ptt=false] - Kya ke taur par voice note
 * @param {MessageOptions} [options={}] - Option Message
 * @returns {Promise<Object>} Sent message
 */
async function sendAudio(sock, jid, audio, ptt = false, options = {}) {
  let buffer;

  if (typeof audio === "string") {
    if (audio.startsWith("http")) {
      buffer = await fetchBuffer(audio);
    } else if (fs.existsSync(audio)) {
      buffer = fs.readFileSync(audio);
    } else {
      throw new Error("Ghalat audio source");
    }
  } else {
    buffer = audio;
  }

  return sock.sendMessage(
    jid,
    {
      audio: buffer,
      ptt,
      mimetype: "audio/mpeg",
    },
    {
      quoted: options.quoted,
    },
  );
}

/**
 * Send karein sticker
 * @param {Object} sock - Socket connection
 * @param {string} jid - JID Destination
 * @param {Buffer|string} sticker - Buffer sticker ya URL
 * @param {MessageOptions} [options={}] - Option Message
 * @returns {Promise<Object>} Sent message
 */
async function sendSticker(sock, jid, sticker, options = {}) {
  let buffer;

  if (typeof sticker === "string") {
    if (sticker.startsWith("http")) {
      buffer = await fetchBuffer(sticker);
    } else if (fs.existsSync(sticker)) {
      buffer = fs.readFileSync(sticker);
    } else {
      throw new Error("Ghalat sticker source");
    }
  } else {
    buffer = sticker;
  }

  return sock.sendMessage(
    jid,
    {
      sticker: buffer,
    },
    {
      quoted: options.quoted,
    },
  );
}

/**
 * Send karein Document/file
 * @param {Object} sock - Socket connection
 * @param {string} jid - JID Destination
 * @param {Buffer|string} file - Buffer file ya path
 * @param {string} fileName - Name file
 * @param {string} [mimetype] - MIME type file
 * @param {MessageOptions} [options={}] - Option Message
 * @returns {Promise<Object>} Sent message
 */
async function sendDocument(sock, jid, file, fileName, mimetype, options = {}) {
  let buffer;

  if (typeof file === "string") {
    if (file.startsWith("http")) {
      buffer = await fetchBuffer(file);
    } else if (fs.existsSync(file)) {
      buffer = fs.readFileSync(file);
    } else {
      throw new Error("Ghalat file source");
    }
  } else {
    buffer = file;
  }

  const mime = mimetype || getMimeType(buffer);

  return sock.sendMessage(
    jid,
    {
      document: buffer,
      fileName,
      mimetype: mime,
      caption: options.caption || "",
    },
    {
      quoted: options.quoted,
    },
  );
}

/**
 * Send karein Contact
 * @param {Object} sock - Socket connection
 * @param {string} jid - JID Destination
 * @param {string} number - Number Contact
 * @param {string} name - Name Contact
 * @param {MessageOptions} [options={}] - Option Message
 * @returns {Promise<Object>} Sent message
 */
async function sendContact(sock, jid, number, name, options = {}) {
  const cleanNumber = number.replace(/[^0-9]/g, "");

  const vcard = `BEGIN:VCARD
VERSION:3.0
FN:${name}
TEL;type=CELL;type=VOICE;waid=${cleanNumber}:+${cleanNumber}
END:VCARD`;

  return sock.sendMessage(
    jid,
    {
      contacts: {
        displayName: name,
        contacts: [{ vcard }],
      },
    },
    {
      quoted: options.quoted,
    },
  );
}

/**
 * Send karein Location
 * @param {Object} sock - Socket connection
 * @param {string} jid - JID Destination
 * @param {number} latitude - Latitude
 * @param {number} longitude - Longitude
 * @param {string} [name=''] - Name Location
 * @param {MessageOptions} [options={}] - Option Message
 * @returns {Promise<Object>} Sent message
 */
async function sendLocation(
  sock,
  jid,
  latitude,
  longitude,
  name = "",
  options = {},
) {
  return sock.sendMessage(
    jid,
    {
      location: {
        degreesLatitude: latitude,
        degreesLongitude: longitude,
        name,
      },
    },
    {
      quoted: options.quoted,
    },
  );
}

/**
 * Send karein react emoji
 * @param {Object} sock - Socket connection
 * @param {string} jid - JID chat
 * @param {string} emoji - Emoji ke liye react
 * @param {Object} key - Message key ke liye react
 * @returns {Promise<Object>} Result
 */
async function sendReact(sock, jid, emoji, key) {
  return sock.sendMessage(jid, {
    react: {
      text: emoji,
      key,
    },
  });
}

/**
 * Send karein Message ke sath typing indicator
 * @param {Object} sock - Socket connection
 * @param {string} jid - JID Destination
 * @param {string} text - Text ke liye sent
 * @param {number} [delay=1000] - Delay typing mein ms
 * @param {MessageOptions} [options={}] - Option Message
 * @returns {Promise<Object>} Sent message
 */
async function sendWithTyping(sock, jid, text, delay = 1000, options = {}) {
  await sock.sendPresenceUpdate("composing", jid);
  await new Promise((r) => setTimeout(r, delay));
  await sock.sendPresenceUpdate("paused", jid);
  return sendText(sock, jid, text, options);
}

/**
 * Send karein Message ke multiple JID
 * @param {Object} sock - Socket connection
 * @param {string[]} jids - Array JID Destination
 * @param {Object} content - Content Message
 * @param {MessageOptions} [options={}] - Option Message
 * @returns {Promise<Object[]>} Array sent messages
 */
async function sendToMultiple(sock, jids, content, options = {}) {
  const results = [];

  for (const jid of jids) {
    try {
      const result = await sock.sendMessage(jid, content, options);
      results.push({ jid, success: true, result });
    } catch (error) {
      results.push({ jid, success: false, error: error.message });
    }
  }

  return results;
}

/**
 * Forward Message ke JID doosra
 * @param {Object} sock - Socket connection
 * @param {string} jid - JID Destination
 * @param {Object} message - Message ke liye mein-forward
 * @param {boolean} [forceForward=false] - Force forward ke sath label
 * @returns {Promise<Object>} Forwarded message
 */
async function forwardMessage(sock, jid, message, forceForward = false) {
  return sock.sendMessage(jid, {
    forward: message,
    force: forceForward,
  });
}

/**
 * Delete Message
 * @param {Object} sock - Socket connection
 * @param {string} jid - JID chat
 * @param {Object} key - Message key
 * @returns {Promise<Object>} Result
 */
async function deleteMessage(sock, jid, key) {
  return sock.sendMessage(jid, {
    delete: key,
  });
}

/**
 * Create kar raha hai quoted message dummy ke liye fake reply
 * @param {string} jid - JID Sender
 * @param {string} text - Text Message
 * @param {string} [pushName='Bot'] - Name Sender
 * @returns {Object} Dummy quoted message
 */
function createQuotedDummy(jid, text, pushName = "Bot") {
  return {
    key: {
      fromMe: false,
      participant: jid,
      remoteJid: jid,
    },
    message: {
      conversation: text,
    },
    pushName,
  };
}

/**
 * Send karein Message ke sath thumbnail link preview
 * @param {Object} sock - Socket connection
 * @param {string} jid - JID Destination
 * @param {string} text - Text Message
 * @param {Object} preview - Preview data
 * @param {string} preview.title - Title preview
 * @param {string} preview.body - Body preview
 * @param {string} text - Text menu
 * @param {Buffer|string} [image] - Image header (opsional)
 * @param {MessageOptions} [options={}] - Option Message
 * @returns {Promise<Object>} Sent message
 */
async function sendWithPreview(sock, jid, text, preview, options = {}) {
  const ctx = saluranCtx();
  ctx.mentionedJid = options.mentions || [];
  return sock.sendMessage(
    jid,
    {
      text,
      contextInfo: ctx,
    },
    {
      quoted: options.quoted,
    },
  );
}

async function sendMenu(sock, jid, text, image = null, options = {}) {
  if (image) {
    return sendImage(sock, jid, image, text, options);
  }
  return sendText(sock, jid, text, options);
}



Object.defineProperty(__hmExports, "sendText", { enumerable: true, get: () => sendText });
Object.defineProperty(__hmExports, "sendReply", { enumerable: true, get: () => sendReply });
Object.defineProperty(__hmExports, "sendImage", { enumerable: true, get: () => sendImage });
Object.defineProperty(__hmExports, "sendVideo", { enumerable: true, get: () => sendVideo });
Object.defineProperty(__hmExports, "sendAudio", { enumerable: true, get: () => sendAudio });
Object.defineProperty(__hmExports, "sendSticker", { enumerable: true, get: () => sendSticker });
Object.defineProperty(__hmExports, "sendDocument", { enumerable: true, get: () => sendDocument });
Object.defineProperty(__hmExports, "sendContact", { enumerable: true, get: () => sendContact });
Object.defineProperty(__hmExports, "sendLocation", { enumerable: true, get: () => sendLocation });
Object.defineProperty(__hmExports, "sendReact", { enumerable: true, get: () => sendReact });
Object.defineProperty(__hmExports, "sendWithTyping", { enumerable: true, get: () => sendWithTyping });
Object.defineProperty(__hmExports, "sendToMultiple", { enumerable: true, get: () => sendToMultiple });
Object.defineProperty(__hmExports, "forwardMessage", { enumerable: true, get: () => forwardMessage });
Object.defineProperty(__hmExports, "deleteMessage", { enumerable: true, get: () => deleteMessage });
Object.defineProperty(__hmExports, "createQuotedDummy", { enumerable: true, get: () => createQuotedDummy });
Object.defineProperty(__hmExports, "sendWithPreview", { enumerable: true, get: () => sendWithPreview });
Object.defineProperty(__hmExports, "sendMenu", { enumerable: true, get: () => sendMenu });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
