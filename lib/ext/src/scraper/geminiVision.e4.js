// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const gemini = __hmDef(require("./gemini.e4.js"));

function buildMessage({ message, history = [], imageBuffer = null }) {
  const parts = [];

  if (Array.isArray(history) && history.length > 0) {
    const historyText = history
      .slice(-10)
      .map((item) => {
        const role = item?.role === "assistant" ? "Assistant" : "User";
        const content = String(item?.content || "").trim();
        return content ? `${role}: ${content}` : "";
      })
      .filter(Boolean)
      .join("\n");

    if (historyText) {
      parts.push(`History percakapan:\n${historyText}`);
    }
  }

  if (imageBuffer) {
    parts.push(
      "User send kar raha hai Image. Agar model nahi kar sakte dekh raha hai Image directly, Fixed jawab sebaik shayad se konteks Text jo maujood hai.",
    );
  }

  parts.push(String(message || "").trim());

  return parts.filter(Boolean).join("\n\n").trim();
}

async function chat({
  message,
  instruction = "",
  imageBuffer = null,
  history = [],
} = {}) {
  const result = await gemini({
    message: buildMessage({ message, history, imageBuffer }),
    instruction,
  });

  return {
    text: result.text,
    raw: result.raw || result.text,
    model: result.model || "gemini",
    sessionId: result.sessionId || null,
  };
}



Object.defineProperty(__hmExports, "chat", { enumerable: true, get: () => chat });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
