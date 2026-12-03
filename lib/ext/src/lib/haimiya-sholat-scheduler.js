// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
const __hmExports = {};
const { getDatabase } = require("./haimiya-database.e4.js");
const { logger } = require("./haimiya-logger.e7.js");
const { CronJob } = require("cron");
const config = __hmDef(require("../../config.e7.js"));
const timeHelper = __hmNs(require("./haimiya-time.js"));
const { saluranCtx } = require("./haimiya-context.e7.js");
const { getTodaySchedule, extractPrayerTimes } = require("./haimiya-sholat-api.js");

const TZ = "Asia/Jakarta";

const SHOLAT_MESSAGES = {
  imsak:
    "🌙 *TIME IMSAK*\n\n> Hai Best Friend, Time Imsak ho chuka pahuncha.\n> Foran eat sahur pehle Time khatam ho gaya.",
  subuh:
    "🌅 *TIME FAJR*\n\n> Hai Best Friend, Namaz Timings Fajr ho chuka pahuncha.\n> Ambilah air wudhu aur segeralah Namaz.",
  terbit:
    "☀️ *TIME TERBIT*\n\n> Sun ho chuka terbit.\n> Mubarak beraktivitas aaj!",
  dhuha:
    "🌤️ *TIME DHUHA*\n\n> Hai Best Friend, Namaz Timings Dhuha ho chuka pahuncha.\n> Bhoolna mat Namaz Dhuha 2-8 rakaat.",
  dzuhur:
    "🌞 *TIME ZUHR*\n\n> Hai Best Friend, Namaz Timings Zuhr ho chuka pahuncha.\n> Ambilah air wudhu aur segeralah Namaz.",
  ashar:
    "🌇 *TIME ASR*\n\n> Hai Best Friend, Namaz Timings Asr ho chuka pahuncha.\n> Ambilah air wudhu aur segeralah Namaz.",
  maghrib:
    "🌆 *TIME MAGHRIB*\n\n> Hai Best Friend, Namaz Timings Maghrib ho chuka pahuncha.\n> Ambilah air wudhu aur segeralah Namaz.",
  isya: "🌙 *TIME ISHA*\n\n> Hai Best Friend, Namaz Timings Isha ho chuka pahuncha.\n> Ambilah air wudhu aur segeralah Namaz.",
};

const GAMBAR_SUASANA = {
  imsak: "https://cdn.gimita.id/download/images_1769502277606_04d594fe.jfif",
  subuh: "https://cdn.gimita.id/download/images_1769502277606_04d594fe.jfif",
  terbit: "https://cdn.gimita.id/download/images_1769502277606_04d594fe.jfif",
  dhuha: "https://cdn.gimita.id/download/images_1769502277606_04d594fe.jfif",
  dzuhur:
    "https://cdn.gimita.id/download/qf2d6868_sheikh-zayed-grand-mosque_625x300_04_March_25_1769502237718_92212561.webp",
  ashar:
    "https://cdn.gimita.id/download/18537d69-a2e0-4dc2-a144-57dde0f359b5_1769502389063_5c004902.jpg",
  maghrib:
    "https://cdn.gimita.id/download/mosque-5950407_1280_1769502206553_660ae15c.webp",
  isya: "https://cdn.gimita.id/download/pngtree-nighttime-mosque-illustration-with-realistic-details-celebrating-ramadan-kareem-mubarak-image_3814083_1769502091988_e4cf3326.jpg",
};

const AUDIO_ADZAN = "https://files.catbox.moe/z2bj5s.mp3";

let sock = null;
let cachedSchedule = null;
let cacheDate = "";
const sholatCronJobs = new Map();
let dailyRefreshJob = null;

function getTodayDateString() {
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: TZ }));
  return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
}

async function loadTodaySchedule() {
  const todayStr = getTodayDateString();
  if (cachedSchedule && cacheDate === todayStr) return cachedSchedule;

  const db = getDatabase();
  const kotaSetting = db.setting("autoSholatKota") || {
    id: "1301",
    nama: "CITY JAKARTA",
  };

  try {
    const jadwalData = await getTodaySchedule(kotaSetting.id);
    const schedule = extractPrayerTimes(jadwalData);
    const daerah = jadwalData.daerah || "DKI JAKARTA";
    
    let cityTz = "Asia/Jakarta";
    const d = daerah.toUpperCase();
    if (d.includes("SULAWESI") || d.includes("BALI") || d.includes("NUSA TENGGARA") || d.includes("KALIMANTAN SELATAN") || d.includes("KALIMANTAN TIMUR") || d.includes("KALIMANTAN UTARA")) {
      cityTz = "Asia/Makassar";
    } else if (d.includes("MALUKU") || d.includes("PAPUA")) {
      cityTz = "Asia/Jayapura";
    }

    cachedSchedule = { schedule, cityTz };
    cacheDate = todayStr;
    return cachedSchedule;
  } catch (e) {
    logger.error("SholatScheduler", `Nakaam fetch Schedule: ${e.message}`);
    return null;
  }
}

function clearSholatCronJobs() {
  for (const [, job] of sholatCronJobs) job.stop();
  sholatCronJobs.clear();
}

async function schedulePrayerTimes() {
  clearSholatCronJobs();

  const db = getDatabase();
  const globalEnabled = db.setting("autoSholat");
  if (!globalEnabled) return;

  const data = await loadTodaySchedule();
  if (!data) return;

  const { schedule, cityTz } = data;

  for (const [sholat, waktu] of Object.entries(schedule)) {
    if (waktu === "-") continue;

    const [hour, minute] = waktu.split(":").map(Number);
    const cronExpr = `${minute} ${hour} * * *`;

    const job = new CronJob(
      cronExpr,
      async () => {
        await sendSholatNotifications(sholat, waktu);
      },
      null,
      true,
      cityTz,
    );

    sholatCronJobs.set(sholat, job);
  }

  logger.info(
    "SholatScheduler",
    `Scheduled ${sholatCronJobs.size} prayer times (Timezone: ${cityTz})`,
  );
}

async function sendSholatNotifications(sholat, waktu) {
  try {
    const db = getDatabase();

    const closeGroup = db.setting("autoSholatCloseGroup") || false;
    const duration = db.setting("autoSholatDuration") || 5;
    const sendAudio = db.setting("autoSholatAudio") !== false;
    const kotaSetting = db.setting("autoSholatKota") || {
      nama: "CITY JAKARTA",
    };

    const saluranId = config.saluran?.id || "120363424132521336@newsletter";
    const saluranName = config.saluran?.name || config.bot?.name || "Abdul MD";

    let groupList = [];
    try {
      const groupsObj = await sock.groupFetchAllParticipating();
      groupList = Object.keys(groupsObj);
    } catch (e) {
      logger.error("SholatScheduler", `Nakaam to fetch groups: ${e.message}`);
      return;
    }

    if (groupList.length === 0) return;

    let sentCount = 0;
    const closedGroups = [];
    const isSholatTime = [
      "subuh",
      "Zuhr",
      "Asr",
      "Maghrib",
      "Isha",
    ].includes(sholat);

    let message = `${SHOLAT_MESSAGES[sholat] || `🕌 *TIME ${sholat.toUpperCase()}*`}\n\n⏰ *${waktu} WIB*\n📍 *${kotaSetting.nama}*`;

    if (closeGroup && isSholatTime) {
      message += `\n\n> 🔒 _Grup closed ${duration} minute ke liye sholat_`;
    }

    for (const groupId of groupList) {
      const groupData = db.data?.groups?.[groupId] || {};
      if (groupData.notifSholat === false) continue;

      try {
        if (sendAudio && isSholatTime) {
          try {
            await sock.sendMessage(groupId, {
              audio: { url: AUDIO_ADZAN },
              mimetype: "audio/mpeg",
              ptt: false,
              contextInfo: {
                ...saluranCtx(),
                forwardedNewsletterMessageInfo: {
                  newsletterJid: saluranId,
                  newsletterName: saluranName,
                  serverMessageId: 127,
                },
              },
            });
          } catch (audioErr) {
            logger.error("SholatScheduler", `Nakaam to send audio to ${groupId}: ${audioErr.message}`);
          }
        }

        await sock.sendMessage(groupId, {
          text: message,
          contextInfo: {
            ...saluranCtx(),
            forwardedNewsletterMessageInfo: {
              newsletterJid: saluranId,
              newsletterName: saluranName,
              serverMessageId: 127,
            },
          },
        });

        if (closeGroup && isSholatTime) {
          try {
            await sock.groupSettingUpdate(groupId, "announcement");
            closedGroups.push(groupId);
          } catch (e) {
            logger.error(
              "SholatScheduler",
              `Nakaam to close ${groupId}: ${e.message}`,
            );
          }
        }

        sentCount++;
        await new Promise((r) => setTimeout(r, 500));
      } catch (err) {
        logger.error(
          "SholatScheduler",
          `Nakaam to send to ${groupId}: ${err.message}`,
        );
      }
    }

    if (closeGroup && closedGroups.length > 0) {
      setTimeout(
        async () => {
          for (const groupId of closedGroups) {
            try {
              await sock.groupSettingUpdate(groupId, "not_announcement");
              await sock.sendMessage(groupId, {
                text: `✅ Group opened wapis baad Namaz ${sholat}.\n\n> Umeed hai Namaz hum received. Aamiin 🤲`,
                contextInfo: {
                  forwardingScore: 9999,
                  isForwarded: true,
                  forwardedNewsletterMessageInfo: {
                    newsletterJid: saluranId,
                    newsletterName: saluranName,
                    serverMessageId: 127,
                  },
                },
              });
              await new Promise((r) => setTimeout(r, 600));
            } catch (e) {
              logger.error(
                "SholatScheduler",
                `Nakaam to open ${groupId}: ${e.message}`,
              );
            }
          }
          logger.info(
            "SholatScheduler",
            `Opened ${closedGroups.length} groups after ${sholat}`,
          );
        },
        duration * 60 * 1000,
      );
    }

    if (sentCount > 0) {
      logger.info(
        "SholatScheduler",
        `Sent ${sholat} notification to ${sentCount} groups` +
          (closedGroups.length > 0 ? ` (${closedGroups.length} closed)` : ""),
      );
    }
  } catch (error) {
    logger.error("SholatScheduler", `Error: ${error.message}`);
  }
}

function initSholatScheduler(socketInstance) {
  sock = socketInstance;

  if (dailyRefreshJob) dailyRefreshJob.stop();

  dailyRefreshJob = new CronJob(
    "1 0 * * *",
    async () => {
      cachedSchedule = null;
      await schedulePrayerTimes();
    },
    null,
    true,
    TZ,
  );

  schedulePrayerTimes();
  logger.info(
    "SholatScheduler",
    "Schedule Namaz Timings automatic ho chuka ON ya bosku (Realtime)",
  );
}

function stopSholatScheduler() {
  clearSholatCronJobs();
  if (dailyRefreshJob) {
    dailyRefreshJob.stop();
    dailyRefreshJob = null;
  }
  logger.info("SholatScheduler", "Schedule Namaz Timings ho chuka dimatiin");
}



Object.defineProperty(__hmExports, "initSholatScheduler", { enumerable: true, get: () => initSholatScheduler });
Object.defineProperty(__hmExports, "stopSholatScheduler", { enumerable: true, get: () => stopSholatScheduler });
Object.defineProperty(__hmExports, "SHOLAT_MESSAGES", { enumerable: true, get: () => SHOLAT_MESSAGES });
Object.defineProperty(__hmExports, "GAMBAR_SUASANA", { enumerable: true, get: () => GAMBAR_SUASANA });
Object.defineProperty(__hmExports, "AUDIO_ADZAN", { enumerable: true, get: () => AUDIO_ADZAN });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
