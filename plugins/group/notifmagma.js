// cr: Abdul MD
// notif/notifmagma — ek file: metadata + code feature (gabungan se engine2/plugins/notif/notifmagma.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "magma"
  ],
  "category": "group",
  "owner": false,
  "group": false,
  "admin": true,
  "botAdmin": false,
  "desc": "Feature magma (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/notif").split('\\').join('/')
module.exports = __hm.plugin("notif/notifmagma", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/notifmagma.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmUrl = require('url').pathToFileURL(__filename).href;
  const __hmExports = {};
  // plugins/magma-notif.js
  // MAGMA Indonesia - Auto Notification Erupsi
  // Anti-Spam + Initial Sync + Persistent Auto Check
  // ESM Plugin
  
  'use strict';
  
  const { magma } = require("../../lib/ext/lib/magma.js");
  const fs = __hmDef(require("node:fs"));
  const path = __hmDef(require("node:path"));
  const { fileURLToPath } = require("node:url");
  
  
  
  
  // =========================================
  // CONFIG
  // =========================================
  
  const CONFIG = {
      CHECK_INTERVAL: 15 * 60 * 1000,
      REALTIME_INTERVAL: 30 * 60 * 1000,
  
      DB_FILE: path.join(
          __dirname,
          '../data/magma-subscribers.json'
      ),
  
      MAX_AGE: 6 * 60 * 60 * 1000,
  
      COOLDOWN_PER_CHAT: 60 * 1000,
      COOLDOWN_PER_VOLCANO: 2 * 60 * 60 * 1000,
  
      MAX_BATCH_SIZE: 3,
  
      SEEN_HISTORY_SIZE: 2000,
  
      MIN_STATUS_LEVEL: 3,
  
      ENABLE_REALTIME_NOTIF: true,
      SEND_IMAGE: true,
  
      REALTIME_NOTIFY_ONLY_CHANGE: true
  };
  
  // =========================================
  // DATABASE
  // =========================================
  
  function getDefaultDB() {
      return {
          chats: [],
          subscribers: {},
          seenEruptions: [],
          lastStatuses: {},
          lastNotifPerChat: {},
          lastNotifPerVolcano: {}
      };
  }
  
  function loadDB() {
      try {
          if (!fs.existsSync(CONFIG.DB_FILE)) {
              return getDefaultDB();
          }
  
          const data = JSON.parse(
              fs.readFileSync(CONFIG.DB_FILE, 'utf8')
          );
  
          // Migrasi database purana
          if (
              data.chats &&
              data.chats.length > 0 &&
              !data.subscribers
          ) {
              data.subscribers = {};
  
              for (const chatId of data.chats) {
                  data.subscribers[chatId] = {
                      images: true,
                      joinedAt: new Date().toISOString()
                  };
              }
  
              data.chats = [];
          }
  
          if (!data.subscribers) {
              data.subscribers = {};
          }
  
          if (!data.seenEruptions) {
              data.seenEruptions = [];
          }
  
          if (!data.lastStatuses) {
              data.lastStatuses = {};
          }
  
          if (!data.lastNotifPerChat) {
              data.lastNotifPerChat = {};
          }
  
          if (!data.lastNotifPerVolcano) {
              data.lastNotifPerVolcano = {};
          }
  
          return data;
  
      } catch (err) {
          console.error(
              '[MAGMA] Nakaam load database:',
              err.message
          );
  
          return getDefaultDB();
      }
  }
  
  function saveDB(data) {
      try {
          const dir = path.dirname(
              CONFIG.DB_FILE
          );
  
          if (!fs.existsSync(dir)) {
              fs.mkdirSync(dir, {
                  recursive: true
              });
          }
  
          fs.writeFileSync(
              CONFIG.DB_FILE,
              JSON.stringify(data, null, 2)
          );
  
      } catch (err) {
          console.error(
              '[MAGMA] Nakaam save database:',
              err.message
          );
      }
  }
  
  function getSubscribers(db) {
      return Object.keys(
          db.subscribers || {}
      );
  }
  
  function getSubscriberConfig(db, chatId) {
      return db.subscribers?.[chatId] || {
          images: true
      };
  }
  
  // =========================================
  // INITIAL SYNC ERUPSI
  // =========================================
  
  async function syncInitialEruptions(db) {
      try {
          const result =
              await magma.getList(1);
  
          const eruptions =
              result.eruptions || [];
  
          let added = 0;
  
          for (const eruption of eruptions) {
              if (!eruption.id) continue;
  
              if (
                  !db.seenEruptions.includes(
                      eruption.id
                  )
              ) {
                  db.seenEruptions.push(
                      eruption.id
                  );
  
                  added++;
              }
          }
  
          if (
              db.seenEruptions.length >
              CONFIG.SEEN_HISTORY_SIZE
          ) {
              db.seenEruptions =
                  db.seenEruptions.slice(
                      -CONFIG.SEEN_HISTORY_SIZE
                  );
          }
  
          console.log(
              `[MAGMA] Initial sync: ${added} data purana ditandai ke taur par seen`
          );
  
          return true;
  
      } catch (err) {
          console.error(
              '[MAGMA] Initial sync eruption nakaam:',
              err.message
          );
  
          return false;
      }
  }
  
  // =========================================
  // INITIAL SYNC REALTIME
  // =========================================
  
  async function syncInitialRealtime(db) {
      try {
          const catalog =
              await magma.getVolcanoCatalog();
  
          if (
              !Array.isArray(catalog) ||
              catalog.length === 0
          ) {
              return false;
          }
  
          const codes = catalog
              .filter(v => v?.code)
              .map(v => v.code);
  
          if (codes.length === 0) {
              return false;
          }
  
          const statuses =
              await magma.fetchRealTimeStatuses(
                  codes,
                  {
                      concurrency: 2
                  }
              );
  
          let synced = 0;
  
          for (const status of statuses || []) {
              if (!status?.code) continue;
  
              if (
                  status.status !== undefined
              ) {
                  db.lastStatuses[
                      status.code
                  ] = status.status;
  
                  synced++;
              }
          }
  
          console.log(
              `[MAGMA] Initial realtime sync: ${synced} status`
          );
  
          return true;
  
      } catch (err) {
          console.error(
              '[MAGMA] Initial realtime sync nakaam:',
              err.message
          );
  
          return false;
      }
  }
  
  // =========================================
  // ANTI-SPAM
  // =========================================
  
  function canNotifyChat(
      db,
      chatId,
      now = Date.now()
  ) {
      const lastNotif =
          db.lastNotifPerChat[
              chatId
          ] || 0;
  
      return (
          now - lastNotif >=
          CONFIG.COOLDOWN_PER_CHAT
      );
  }
  
  function canNotifyVolcano(
      db,
      volcanoName,
      now = Date.now()
  ) {
      const key = String(
          volcanoName || ''
      )
          .toLowerCase()
          .trim();
  
      if (!key) return true;
  
      const lastNotif =
          db.lastNotifPerVolcano[
              key
          ] || 0;
  
      return (
          now - lastNotif >=
          CONFIG.COOLDOWN_PER_VOLCANO
      );
  }
  
  function markChatNotified(
      db,
      chatId
  ) {
      db.lastNotifPerChat[
          chatId
      ] = Date.now();
  }
  
  function markVolcanoNotified(
      db,
      volcanoName
  ) {
      const key = String(
          volcanoName || ''
      )
          .toLowerCase()
          .trim();
  
      if (key) {
          db.lastNotifPerVolcano[
              key
          ] = Date.now();
      }
  }
  
  // =========================================
  // DETEKSI ERUPSI
  // =========================================
  
  function isActualEruption(
      eruption
  ) {
      const desc = String(
          eruption.description || ''
      ).toLowerCase();
  
      return /erupsi|letusan|abu\s*vulkanik|lava|awan\s*panas|guguran/i.test(
          desc
      );
  }
  
  // =========================================
  // FORMAT ERUPSI
  // =========================================
  
  function formatEruptionMessage(
      eruption
  ) {
      let msg = '';
  
      msg += `🌋 *ERUPSI MOUNTAIN API*\n`;
      msg += `━━━━━━━━━━━━━━━━━━━━━━\n\n`;
  
      msg += `⛰️ *Mountain:* ${
          eruption.volcanoName ||
          'Unknown'
      }\n`;
  
      if (eruption.localTime) {
          msg += `🕐 *Waqt:* ${
              eruption.localTime.replace(
                  'T',
                  ' '
              )
          } ${
              eruption.timezone ||
              'WIB'
          }\n`;
      }
  
      if (eruption.description) {
          msg += `\n📝 *Tafseel:*\n`;
          msg += `${eruption.description}\n`;
      }
  
      if (eruption.recommendation) {
          msg += `\n⚠️ *Rekomendasi:*\n`;
          msg += `${eruption.recommendation}\n`;
      }
  
      if (eruption.detailUrl) {
          const fullUrl =
              eruption.detailUrl.startsWith(
                  'http'
              )
                  ? eruption.detailUrl
                  : `https://magma.esdm.go.id${eruption.detailUrl}`;
  
          msg += `\n🔗 ${fullUrl}\n`;
      }
  
      msg += `\n_MAGMA ESDM Indonesia_`;
  
      return msg;
  }
  
  // =========================================
  // FORMAT REALTIME
  // =========================================
  
  function formatRealtimeStatusMessage(
      status
  ) {
      let msg = '';
  
      msg += `📊 *UPDATE STATUS MOUNTAIN API*\n`;
      msg += `━━━━━━━━━━━━━━━━━━━━━━\n\n`;
  
      msg += `⛰️ *${
          status.name ||
          status.code
      }*\n`;
  
      msg += `📈 *Status:* ${
          status.statusLabel ||
          'Unknown'
      }\n`;
  
      if (status.reportPeriod) {
          msg += `🕐 ${status.reportPeriod}\n`;
      }
  
      if (status.recommendation) {
          msg += `\n⚠️ *Rekomendasi:*\n`;
          msg += `${status.recommendation}\n`;
      }
  
      msg += `\n_MAGMA ESDM Indonesia_`;
  
      return msg;
  }
  
  // =========================================
  // SEND NOTIFICATION
  // =========================================
  
  async function sendNotification(
      conn,
      chatId,
      text,
      imageUrl,
      sendImage
  ) {
      try {
          if (
              CONFIG.SEND_IMAGE &&
              sendImage &&
              imageUrl
          ) {
              const validImage =
                  /^https?:\/\/.+\.(jpg|jpeg|png|webp|gif)(\?.*)?$/i.test(
                      imageUrl
                  ) ||
                  imageUrl.includes(
                      'magma.esdm.go.id'
                  );
  
              if (validImage) {
                  await conn.sendMessage(
                      chatId,
                      {
                          image: {
                              url: imageUrl
                          },
                          caption: text
                      }
                  );
  
                  return true;
              }
          }
  
          await conn.sendMessage(
              chatId,
              {
                  text
              }
          );
  
          return true;
  
      } catch (err) {
          console.error(
              `[MAGMA] Nakaam bhejein ke ${chatId}:`,
              err.message
          );
  
          try {
              await conn.sendMessage(
                  chatId,
                  {
                      text
                  }
              );
  
              return true;
  
          } catch (e) {
              console.error(
                  '[MAGMA] Fallback nakaam:',
                  e.message
              );
  
              return false;
          }
      }
  }
  
  // =========================================
  // Check karein ERUPSI
  // =========================================
  
  async function checkEruptions(
      conn
  ) {
      if (!conn) return;
  
      try {
          const db = loadDB();
  
          const subscribers =
              getSubscribers(db);
  
          if (
              subscribers.length === 0
          ) {
              return;
          }
  
          const result =
              await magma.getList(1);
  
          const eruptions =
              result.eruptions || [];
  
          if (
              eruptions.length === 0
          ) {
              return;
          }
  
          const now = Date.now();
  
          const newEruptions = [];
  
          for (const e of eruptions) {
              if (!e.id) continue;
  
              if (
                  db.seenEruptions.includes(
                      e.id
                  )
              ) {
                  continue;
              }
  
              // Age data
              if (e.localTime) {
                  const erupTime =
                      new Date(
                          e.localTime +
                          '+07:00'
                      ).getTime();
  
                  if (
                      !isNaN(erupTime) &&
                      now - erupTime >
                      CONFIG.MAX_AGE
                  ) {
                      db.seenEruptions.push(
                          e.id
                      );
  
                      continue;
                  }
              }
  
              // Nahi hai erupsi
              if (
                  !isActualEruption(e)
              ) {
                  db.seenEruptions.push(
                      e.id
                  );
  
                  continue;
              }
  
              // Intezar Mountain
              if (
                  !canNotifyVolcano(
                      db,
                      e.volcanoName,
                      now
                  )
              ) {
                  console.log(
                      `[MAGMA] Skip ${e.volcanoName} - volcano cooldown`
                  );
  
                  db.seenEruptions.push(
                      e.id
                  );
  
                  continue;
              }
  
              newEruptions.push(e);
  
              db.seenEruptions.push(
                  e.id
              );
  
              if (
                  newEruptions.length >=
                  CONFIG.MAX_BATCH_SIZE
              ) {
                  break;
              }
          }
  
          // Trim history
          if (
              db.seenEruptions.length >
              CONFIG.SEEN_HISTORY_SIZE
          ) {
              db.seenEruptions =
                  db.seenEruptions.slice(
                      -CONFIG.SEEN_HISTORY_SIZE
                  );
          }
  
          if (
              newEruptions.length === 0
          ) {
              saveDB(db);
              return;
          }
  
          // Fetch detail
          let enriched =
              newEruptions;
  
          try {
              enriched =
                  await magma.fetchDetails(
                      newEruptions,
                      {
                          concurrency: 2
                      }
                  );
  
          } catch (err) {
              console.error(
                  '[MAGMA] Enrich error:',
                  err.message
              );
          }
  
          // Broadcast
          for (
              const eruption
              of enriched
          ) {
              const msg =
                  formatEruptionMessage(
                      eruption
                  );
  
              let sentCount = 0;
  
              for (
                  const chatId
                  of subscribers
              ) {
                  if (
                      !canNotifyChat(
                          db,
                          chatId,
                          now
                      )
                  ) {
                      console.log(
                          `[MAGMA] Skip ${chatId} - chat cooldown`
                      );
  
                      continue;
                  }
  
                  const subCfg =
                      getSubscriberConfig(
                          db,
                          chatId
                      );
  
                  const ok =
                      await sendNotification(
                          conn,
                          chatId,
                          msg,
                          eruption.imageUrl,
                          subCfg.images !== false
                      );
  
                  if (ok) {
                      markChatNotified(
                          db,
                          chatId
                      );
  
                      sentCount++;
                  }
  
                  await new Promise(
                      resolve =>
                          setTimeout(
                              resolve,
                              2000
                          )
                  );
              }
  
              if (sentCount > 0) {
                  markVolcanoNotified(
                      db,
                      eruption.volcanoName
                  );
  
                  console.log(
                      `[MAGMA] ${eruption.volcanoName} → ${sentCount} chat`
                  );
              }
          }
  
          saveDB(db);
  
      } catch (err) {
          console.error(
              '[MAGMA] Error checkEruptions:',
              err.message
          );
      }
  }
  
  // =========================================
  // Check karein REALTIME
  // =========================================
  
  async function checkRealtimeStatus(
      conn
  ) {
      if (!CONFIG.ENABLE_REALTIME_NOTIF) {
          return;
      }
  
      if (!conn) return;
  
      try {
          const db = loadDB();
  
          const subscribers =
              getSubscribers(db);
  
          if (
              subscribers.length === 0
          ) {
              return;
          }
  
          const catalog =
              await magma.getVolcanoCatalog();
  
          const watchlist =
              catalog.filter(v =>
                  v.status &&
                  v.status >=
                  CONFIG.MIN_STATUS_LEVEL
              );
  
          if (
              watchlist.length === 0
          ) {
              return;
          }
  
          console.log(
              `[MAGMA] Check karein realtime ${watchlist.length} Mountain`
          );
  
          const codes =
              watchlist
                  .map(v => v.code)
                  .filter(Boolean);
  
          const statuses =
              await magma.fetchRealTimeStatuses(
                  codes,
                  {
                      concurrency: 2
                  }
              );
  
          for (
              const status
              of statuses || []
          ) {
              if (!status?.code) {
                  continue;
              }
  
              const prevStatus =
                  db.lastStatuses[
                      status.code
                  ];
  
              const currentStatus =
                  status.status;
  
              let shouldNotify = false;
  
              // Pehli baar:
              // sirf catat status.
              if (
                  prevStatus === undefined
              ) {
                  shouldNotify = false;
              }
  
              // Status up
              else if (
                  currentStatus >
                      prevStatus &&
                  currentStatus >=
                      CONFIG.MIN_STATUS_LEVEL
              ) {
                  shouldNotify = true;
              }
  
              if (shouldNotify) {
                  if (
                      !canNotifyVolcano(
                          db,
                          status.name ||
                          status.code
                      )
                  ) {
                      console.log(
                          `[MAGMA] Skip realtime ${status.name} - volcano cooldown`
                      );
  
                      db.lastStatuses[
                          status.code
                      ] = currentStatus;
  
                      continue;
                  }
  
                  const msg =
                      formatRealtimeStatusMessage(
                          status
                      );
  
                  let sentCount = 0;
  
                  for (
                      const chatId
                      of subscribers
                  ) {
                      if (
                          !canNotifyChat(
                              db,
                              chatId
                          )
                      ) {
                          continue;
                      }
  
                      const subCfg =
                          getSubscriberConfig(
                              db,
                              chatId
                          );
  
                      const ok =
                          await sendNotification(
                              conn,
                              chatId,
                              msg,
                              status.visualPhoto ||
                              null,
                              subCfg.images !== false
                          );
  
                      if (ok) {
                          markChatNotified(
                              db,
                              chatId
                          );
  
                          sentCount++;
                      }
  
                      await new Promise(
                          resolve =>
                              setTimeout(
                                  resolve,
                                  2000
                              )
                      );
                  }
  
                  if (sentCount > 0) {
                      markVolcanoNotified(
                          db,
                          status.name ||
                          status.code
                      );
  
                      console.log(
                          `[MAGMA] Realtime ${status.name} up ke ${currentStatus} → ${sentCount} chat`
                      );
                  }
              }
  
              // Hamesha update status aakhri
              db.lastStatuses[
                  status.code
              ] = currentStatus;
          }
  
          // Batasi status history
          const statusKeys =
              Object.keys(
                  db.lastStatuses
              );
  
          if (statusKeys.length > 200) {
              const toKeep =
                  statusKeys.slice(-200);
  
              const newStatuses = {};
  
              for (
                  const key
                  of toKeep
              ) {
                  newStatuses[key] =
                      db.lastStatuses[key];
              }
  
              db.lastStatuses =
                  newStatuses;
          }
  
          saveDB(db);
  
      } catch (err) {
          console.error(
              '[MAGMA] Error checkRealtimeStatus:',
              err.message
          );
      }
  }
  
  // =========================================
  // PERSISTENT AUTO CHECK
  // =========================================
  
  const MAGMA_STATE_KEY =
      '__HAIMIYA_MAGMA_AUTO_CHECK__';
  
  function getMagmaState() {
      if (
          !global[MAGMA_STATE_KEY]
      ) {
          global[MAGMA_STATE_KEY] = {
              started: false,
              conn: null,
              eruptionTimer: null,
              realtimeTimer: null,
              bootstrapTimer: null,
              initialTimer: null
          };
      }
  
      return global[
          MAGMA_STATE_KEY
      ];
  }
  
  function startAutoCheck(conn) {
      if (!conn) {
          return false;
      }
  
      const state =
          getMagmaState();
  
      // Agar ho chuka on,
      // sirf update connection.
      if (state.started) {
          state.conn = conn;
          return true;
      }
  
      state.conn = conn;
      state.started = true;
  
      console.log(
          `[MAGMA] Auto-check on. ` +
          `Erupsi: ${
              CONFIG.CHECK_INTERVAL / 60000
          }m, ` +
          `Realtime: ${
              CONFIG.REALTIME_INTERVAL / 60000
          }m`
      );
  
      // =====================================
      // INITIAL CHECK
      // =====================================
  
      state.initialTimer =
          setTimeout(async () => {
              try {
                  if (!state.conn) {
                      return;
                  }
  
                  await checkEruptions(
                      state.conn
                  );
  
              } catch (err) {
                  console.error(
                      '[MAGMA] Initial eruption check error:',
                      err.message
                  );
              }
  
              try {
                  if (!state.conn) {
                      return;
                  }
  
                  await checkRealtimeStatus(
                      state.conn
                  );
  
              } catch (err) {
                  console.error(
                      '[MAGMA] Initial realtime check error:',
                      err.message
                  );
              }
  
              state.initialTimer = null;
  
          }, 60 * 1000);
  
      // =====================================
      // ERUPSI TIMER
      // =====================================
  
      state.eruptionTimer =
          setInterval(async () => {
              try {
                  if (!state.conn) {
                      return;
                  }
  
                  await checkEruptions(
                      state.conn
                  );
  
              } catch (err) {
                  console.error(
                      '[MAGMA] Interval eruption error:',
                      err.message
                  );
              }
          }, CONFIG.CHECK_INTERVAL);
  
      // =====================================
      // REALTIME TIMER
      // =====================================
  
      state.realtimeTimer =
          setInterval(async () => {
              try {
                  if (!state.conn) {
                      return;
                  }
  
                  await checkRealtimeStatus(
                      state.conn
                  );
  
              } catch (err) {
                  console.error(
                      '[MAGMA] Interval realtime error:',
                      err.message
                  );
              }
          }, CONFIG.REALTIME_INTERVAL);
  
      return true;
  }
  
  // =========================================
  // AUTO BOOTSTRAP
  // =========================================
  
  function bootstrapMagma() {
      const state =
          getMagmaState();
  
      if (state.started) {
          return;
      }
  
      const conn =
          global.conn ||
          global.sock ||
          global.client ||
          global.connection;
  
      if (conn) {
          startAutoCheck(conn);
  
          return;
      }
  
      if (state.bootstrapTimer) {
          return;
      }
  
      console.log(
          '[MAGMA] Waiting connection bot ke liye auto-start...'
      );
  
      state.bootstrapTimer =
          setInterval(() => {
              try {
                  const currentConn =
                      global.conn ||
                      global.sock ||
                      global.client ||
                      global.connection;
  
                  if (!currentConn) {
                      return;
                  }
  
                  startAutoCheck(
                      currentConn
                  );
  
                  clearInterval(
                      state.bootstrapTimer
                  );
  
                  state.bootstrapTimer =
                      null;
  
              } catch (err) {
                  console.error(
                      '[MAGMA] Bootstrap error:',
                      err.message
                  );
              }
          }, 5000);
  }
  
  // Run karein automatic waqt plugin diload.
  bootstrapMagma();
  
  // =========================================
  // HANDLER
  // =========================================
  
  let handler = async (
      m,
      {
          conn,
          command,
          text,
          args
      }
  ) => {
      const db = loadDB();
  
      // Make sure karein connection Latest istemal hota hai.
      startAutoCheck(conn);
  
      const chatId = m.chat;
  
      const subCfg =
          getSubscriberConfig(
              db,
              chatId
          );
  
      const isSubscribed =
          !!db.subscribers[
              chatId
          ];
  
      // =====================================
      // .magma on
      // =====================================
  
      if (
          command === 'magma' &&
          (
              text === 'on' ||
              text === 'subscribe'
          )
      ) {
          if (isSubscribed) {
              return m.reply(
                  `✅ Chat ye ho chuka subscribe.\n\n` +
                  `📊 *Config:*\n` +
                  `• Tasveer bhejein: ${
                      subCfg.images
                          ? '✅ On'
                          : '❌ Off'
                  }\n\n` +
                  `Istemal karein *.magma image on/off* ke liye tabdeel karein.`
              );
          }
  
          await m.reply(
              `⏳ Enabling Notification MAGMA...`
          );
  
          const eruptionSync =
              await syncInitialEruptions(
                  db
              );
  
          await syncInitialRealtime(
              db
          );
  
          db.subscribers[
              chatId
          ] = {
              images: true,
              joinedAt:
                  new Date().toISOString()
          };
  
          saveDB(db);
  
          return m.reply(
              `✅ *Kamyab subscribe!*\n\n` +
              `🔔 Notification on ke liye:\n` +
              `• Erupsi Mountain api naya\n` +
              `• Kenaikan status Mountain\n` +
              `• Photo erupsi (agar Available)\n\n` +
              `🛡️ *Initial Sync:* ${
                  eruptionSync
                      ? '✅ Safe'
                      : '⚠️ Failed'
              }\n` +
              `🚫 Anti-spam: on\n\n` +
              `📌 Data erupsi/status jo ho chuka maujood hai waqt subscribe nahi hoga bheja gaya repeat.\n\n` +
              `*Customize:*\n` +
              `• *.magma image on/off*\n\n` +
              `Istemal karein *.magma off* ke liye unsubscribe.`
          );
      }
  
      // =====================================
      // .magma image on/off
      // =====================================
  
      if (
          command === 'magma' &&
          args[0] === 'image'
      ) {
          if (!isSubscribed) {
              return m.reply(
                  '❌ Subscribe pehle ke sath *.magma on*'
              );
          }
  
          const mode =
              args[1]?.toLowerCase();
  
          if (
              mode !== 'on' &&
              mode !== 'off'
          ) {
              return m.reply(
                  `❌ Format: *.magma image on* ya *.magma image off*`
              );
          }
  
          db.subscribers[
              chatId
          ].images =
              mode === 'on';
  
          saveDB(db);
  
          return m.reply(
              `${
                  mode === 'on'
                      ? '✅'
                      : '❌'
              } *Tasveer bhejein ${
                  mode === 'on'
                      ? 'enabled'
                      : 'turned OFF'
              }.*`
          );
      }
  
      // =====================================
      // .magma off
      // =====================================
  
      if (
          command === 'magma' &&
          (
              text === 'off' ||
              text === 'unsubscribe'
          )
      ) {
          if (!isSubscribed) {
              return m.reply(
                  '❌ Chat ye abhi nahi subscribe.'
              );
          }
  
          delete db.subscribers[
              chatId
          ];
  
          delete db.lastNotifPerChat[
              chatId
          ];
  
          saveDB(db);
  
          return m.reply(
              '❌ *Kamyab unsubscribe.*'
          );
      }
  
      // =====================================
      // .magma setting
      // =====================================
  
      if (
          command === 'magma' &&
          (
              text === 'setting' ||
              text === 'config' ||
              text === 'status'
          )
      ) {
          if (!isSubscribed) {
              return m.reply(
                  '❌ Chat ye abhi nahi subscribe. Type karein *.magma on* pehle.'
              );
          }
  
          const totalSubs =
              getSubscribers(db).length;
  
          const lastNotif =
              db.lastNotifPerChat[
                  chatId
              ];
  
          const lastNotifStr =
              lastNotif
                  ? new Date(
                      lastNotif
                  ).toLocaleString(
                      'id-ID'
                  )
                  : 'Abhi nahi kabhi';
  
          return m.reply(
              `📊 *SETTING NOTIF MAGMA*\n` +
              `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
  
              `*Chat ye:*\n` +
              `• Status: ✅ Subscribe\n` +
              `• Tasveer bhejein: ${
                  subCfg.images
                      ? '✅ On'
                      : '❌ Off'
              }\n` +
              `• Notif aakhri: ${lastNotifStr}\n` +
              `• Jab se: ${
                  subCfg.joinedAt?.slice(
                      0,
                      10
                  ) || '-'
              }\n\n` +
  
              `*Global:*\n` +
              `• Total subscriber: ${totalSubs} chat\n` +
              `• Interval erupsi: ${
                  CONFIG.CHECK_INTERVAL /
                  60000
              } minute\n` +
              `• Interval realtime: ${
                  CONFIG.REALTIME_INTERVAL /
                  60000
              } minute\n` +
              `• Cooldown per chat: ${
                  CONFIG.COOLDOWN_PER_CHAT /
                  1000
              } second\n` +
              `• Cooldown per Mountain: ${
                  CONFIG.COOLDOWN_PER_VOLCANO /
                  60000
              } minute\n\n` +
  
              `🚫 *Anti-spam:* On\n` +
              `🔄 *Auto-check:* On`
          );
      }
  
      // =====================================
      // .magma abhi
      // =====================================
  
      if (
          command === 'magma' &&
          (
              text === 'sekarang' ||
              text === 'now' ||
              text === 'cek'
          )
      ) {
          await m.reply(
              '🔍 Check karein manual...'
          );
  
          await checkEruptions(
              conn
          );
  
          await m.reply(
              '✅ Khatam.'
          );
  
          return;
      }
  
      // =====================================
      // .magma list
      // =====================================
  
      if (
          command === 'magma' &&
          (
              text === 'list' ||
              text === 'terbaru'
          )
      ) {
          await m.react('⏳');
  
          try {
              const result =
                  await magma.getList(1);
  
              const eruptions =
                  result.eruptions || [];
  
              if (
                  eruptions.length === 0
              ) {
                  await m.react('❌');
  
                  return m.reply(
                      '❌ Koi data nahi mila erupsi Latest.'
                  );
              }
  
              let msg =
                  `🌋 *ERUPSI LATEST*\n`;
  
              msg +=
                  `━━━━━━━━━━━━━━━━━━━━━━\n\n`;
  
              for (
                  let i = 0;
                  i <
                  Math.min(
                      eruptions.length,
                      5
                  );
                  i++
              ) {
                  const e =
                      eruptions[i];
  
                  msg +=
                      `*${i + 1}. ${
                          e.volcanoName
                      }*\n`;
  
                  if (e.localTime) {
                      msg +=
                          `   🕐 ${
                              e.localTime.replace(
                                  'T',
                                  ' '
                              )
                          }\n`;
                  }
  
                  if (e.description) {
                      const desc =
                          e.description.length >
                          100
                              ? e.description.slice(
                                  0,
                                  100
                              ) + '...'
                              : e.description;
  
                      msg +=
                          `   📝 ${desc}\n`;
                  }
  
                  msg += '\n';
              }
  
              await m.reply(msg);
              await m.react('✅');
  
          } catch (err) {
              await m.react('❌');
  
              return m.reply(
                  `❌ Error: ${err.message}`
              );
          }
  
          return;
      }
  
      // =====================================
      // .magma Mountain <kode>
      // =====================================
  
      if (
          command === 'magma' &&
          args[0] === 'gunung' &&
          args[1]
      ) {
          await m.react('⏳');
  
          try {
              const code =
                  args[1].toUpperCase();
  
              const status =
                  await magma.getRealTimeStatus(
                      code
                  );
  
              const msg =
                  formatRealtimeStatusMessage(
                      status
                  );
  
              if (
                  status.visualPhoto &&
                  subCfg.images
              ) {
                  await conn.sendMessage(
                      m.chat,
                      {
                          image: {
                              url:
                                  status.visualPhoto
                          },
                          caption: msg
                      },
                      {
                          quoted: m
                      }
                  );
  
              } else {
                  await m.reply(msg);
              }
  
              await m.react('✅');
  
          } catch (err) {
              await m.react('❌');
  
              return m.reply(
                  `❌ Error: ${err.message}`
              );
          }
  
          return;
      }
  
      // =====================================
      // .magma catalog
      // =====================================
  
      if (
          command === 'magma' &&
          (
              text === 'catalog' ||
              text === 'katalog'
          )
      ) {
          await m.react('⏳');
  
          try {
              const catalog =
                  await magma.getVolcanoCatalog();
  
              let msg =
                  `🌋 *KATALOG MOUNTAIN API*\n`;
  
              msg +=
                  `Total: ${catalog.length} gunung\n\n`;
  
              const byStatus = {
                  1: [],
                  2: [],
                  3: [],
                  4: []
              };
  
              for (const v of catalog) {
                  if (
                      v.status &&
                      byStatus[v.status]
                  ) {
                      byStatus[
                          v.status
                      ].push(v);
                  }
              }
  
              const labels = {
                  1: '🟢 Level I',
                  2: '🟡 Level II',
                  3: '🟠 Level III',
                  4: '🔴 Level IV'
              };
  
              for (
                  const [
                      level,
                      list
                  ]
                  of Object.entries(
                      byStatus
                  )
              ) {
                  if (
                      list.length === 0
                  ) {
                      continue;
                  }
  
                  msg +=
                      `*${labels[level]}* (${list.length})\n`;
  
                  for (
                      const v
                      of list
                  ) {
                      msg +=
                          `  • ${v.name} (${v.code})\n`;
                  }
  
                  msg += '\n';
              }
  
              await m.reply(msg);
              await m.react('✅');
  
          } catch (err) {
              await m.react('❌');
  
              return m.reply(
                  `❌ Error: ${err.message}`
              );
          }
  
          return;
      }
  
      // =====================================
      // HELP
      // =====================================
  
      if (
          command === 'magma' &&
          !text
      ) {
          return m.reply(
              `🌋 *MAGMA INDONESIA NOTIF*\n` +
              `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
  
              `*Subscribe:*\n` +
              `• *.magma on* - On karein notif\n` +
              `• *.magma off* - Band karein notif\n` +
              `• *.magma setting* - Dekhein setting\n\n` +
  
              `*Customize:*\n` +
              `• *.magma image on/off* - Toggle Photo\n\n` +
  
              `*Info:*\n` +
              `• *.magma list* - Erupsi Latest\n` +
              `• *.magma catalog* - Sab Mountain\n` +
              `• *.magma Mountain <kode>* - Status Mountain\n` +
              `• *.magma abhi* - Check karein manual\n\n` +
  
              `🛡️ *Initial Sync on*\n` +
              `🚫 Anti-spam on\n` +
              `🔄 Auto-check Fixed on baad restart`
          );
      }
  };
  
  // =========================================
  // HANDLER CONFIG
  // =========================================
  
  handler.help = [
      'magma on',
      'magma off',
      'magma setting',
      'magma image on/off',
      'magma list',
      'magma catalog',
      'magma Mountain <kode>',
      'magma sekarang'
  ];
  
  handler.tags = [
      'notif',
      'info',
      'magma'
  ];
  
  handler.command = /^magma$/i;
  handler.admin = true;
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
