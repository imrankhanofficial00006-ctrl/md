// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const axios = __hmDef(require("axios"));
const FormData = __hmDef(require("form-data"));
const fs = __hmDef(require("fs"));
const os = __hmDef(require("os"));
const path = __hmDef(require("path"));
const crypto = __hmDef(require("crypto"));

const API_URL = "https://fgsi.dpdns.org/api/tools/enchantVideo";
const DEFAULT_API_KEY = "fgsiapi-20c1605c-6d";
const PENDING_STATUSES = new Set([
  "pending",
  "processing",
  "queued",
  "running",
]);

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function createEnhanceTask(filePath, apiKey = DEFAULT_API_KEY) {
  if (!fs.existsSync(filePath)) throw new Error("file not found");

  const form = new FormData();
  form.append("file", fs.createReadStream(filePath), path.basename(filePath));

  const response = await axios.post(API_URL, form, {
    headers: {
      ...form.getHeaders(),
      "Content-Type": "multipart/form-data",
      apikey: apiKey,
    },
    maxBodyLength: Infinity,
    maxContentLength: Infinity,
    timeout: 120000,
  });

  const payload = response.data;

  if (!payload?.status || !payload?.data?.pollUrl) {
    throw new Error(payload?.message || "Failed! Create nahi ho saka task HD video");
  }

  return {
    taskId: payload.data.taskId,
    createdAt: payload.data.createdAt,
    pollUrl: payload.data.pollUrl,
  };
}

async function pollEnhanceTask(
  pollUrl,
  {
    apiKey = DEFAULT_API_KEY,
    pollIntervalMs = 3000,
    timeoutMs = 10 * 60 * 1000,
    maxTransientErrors = 5,
  } = {},
) {
  const startedAt = Date.now();
  let transientErrors = 0;
  let lastPayload = null;

  while (Date.now() - startedAt < timeoutMs) {
    try {
      const response = await axios.get(pollUrl, {
        headers: { apikey: apiKey },
        timeout: 30000,
      });

      const payload = response.data;
      const status = String(payload?.data?.status || "").trim();
      const normalizedStatus = status.toLowerCase();
      lastPayload = payload;
      transientErrors = 0;

      if (normalizedStatus === "success") {
        const result = payload?.data?.result;
        if (!result?.res_url) {
          throw new Error("HD video khatam lekin url nateeja nahi mila");
        }

        return {
          taskId: payload?.data?.taskId,
          createdAt: payload?.data?.createdAt,
          ...result,
        };
      }

      if (
        ["failed", "error", "cancelled", "canceled"].includes(normalizedStatus)
      ) {
        const terminalError = new Error(
          payload?.message ||
            payload?.data?.message ||
            `HD video nakaam ke sath status ${status}`,
        );
        terminalError.isTerminal = true;
        throw terminalError;
      }

      if (!payload?.status && !PENDING_STATUSES.has(normalizedStatus)) {
        const terminalError = new Error(
          payload?.message || "Polling HD video Failed",
        );
        terminalError.isTerminal = true;
        throw terminalError;
      }
    } catch (error) {
      if (error?.isTerminal) {
        throw error;
      }
      transientErrors += 1;
      if (transientErrors >= maxTransientErrors) {
        throw new Error(
          error?.response?.data?.message ||
            error?.message ||
            "Polling HD video Failed",
        );
      }
    }

    await delay(pollIntervalMs);
  }

  throw new Error(lastPayload?.message || "Timeout waiting Result HD video");
}

async function videoenhancer(
  video,
  {
    filename,
    apiKey = DEFAULT_API_KEY,
    pollIntervalMs = 3000,
    timeoutMs = 10 * 60 * 1000,
  } = {},
) {
  if (!video) throw new Error("video is required");

  const safeName =
    filename ||
    `hdvid-${crypto.randomUUID?.() || crypto.randomBytes(16).toString("hex")}.mp4`;
  const filePath = Buffer.isBuffer(video)
    ? path.join(os.tmpdir(), safeName)
    : video;
  const shouldCleanup = Buffer.isBuffer(video);

  if (shouldCleanup) {
    await fs.promises.writeFile(filePath, video);
  }

  try {
    const task = await createEnhanceTask(filePath, apiKey);
    const result = await pollEnhanceTask(task.pollUrl, {
      apiKey,
      pollIntervalMs,
      timeoutMs,
    });

    return {
      taskId: task.taskId,
      pollUrl: task.pollUrl,
      createdAt: task.createdAt,
      ...result,
      resultUrl: result.res_url,
    };
  } finally {
    if (shouldCleanup) {
      try {
        await fs.promises.unlink(filePath);
      } catch {}
    }
  }
}

const __hmDefault = videoenhancer;


Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
Object.defineProperty(__hmExports, "createEnhanceTask", { enumerable: true, get: () => createEnhanceTask });
Object.defineProperty(__hmExports, "pollEnhanceTask", { enumerable: true, get: () => pollEnhanceTask });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
