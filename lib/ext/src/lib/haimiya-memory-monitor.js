// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmExports = {};
const { logger } = require("./haimiya-logger.e7.js");
const RSS_LIMIT = 1024 * 1024 * 1024;
const CHECK_INTERVAL = 5 * 60 * 1000;

let monitorTimer = null;

function formatMB(bytes) {
  return (bytes / 1024 / 1024).toFixed(1) + "MB";
}

function startMemoryMonitor() {
  if (monitorTimer) return;

  monitorTimer = setInterval(() => {
    const mem = process.memoryUsage();

    if (global.gc) global.gc();

    logger.system(
      "memory",
      `rss ${formatMB(mem.rss)} · heap ${formatMB(mem.heapUsed)}/${formatMB(mem.heapTotal)}`,
    );
  }, CHECK_INTERVAL);

  if (monitorTimer.unref) monitorTimer.unref();
  logger.success(
    "memory",
    `Pantau RAM on, limit ${formatMB(RSS_LIMIT)}, check karein har ${CHECK_INTERVAL / 60000} minute`,
  );
}

function stopMemoryMonitor() {
  if (monitorTimer) {
    clearInterval(monitorTimer);
    monitorTimer = null;
  }
}



Object.defineProperty(__hmExports, "startMemoryMonitor", { enumerable: true, get: () => startMemoryMonitor });
Object.defineProperty(__hmExports, "stopMemoryMonitor", { enumerable: true, get: () => stopMemoryMonitor });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
