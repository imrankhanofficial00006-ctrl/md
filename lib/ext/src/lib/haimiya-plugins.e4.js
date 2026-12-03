// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const __donorReg = __hmDef(require("../../../adapter/registry.js"));
const fs = __hmDef(require("fs"));
const path = __hmDef(require("path"));
const { theme, chalk, logger } = require("./haimiya-logger.e4.js");
/**
 * @typedef {Object} PluginConfig
 * @property {string} name - Name command (baghair prefix)
 * @property {string[]} alias - Array alias ke liye command
 * @property {string} category - Category plugin (owner, main, utility, fun, wagera)
 * @property {string} description - Description singkat command
 * @property {string} usage - Use karne ka tareeqa command
 * @property {string} example - Usage Example command
 * @property {boolean} isOwner - Kya command sirf owner
 * @property {boolean} isPremium - Kya command sirf premium user
 * @property {boolean} isGroup - Kya command sirf ke liye group
 * @property {boolean} isPrivate - Kya command sirf ke liye private chat
 * @property {boolean} isAdmin - Kya command requires admin group
 * @property {boolean} isBotAdmin - Kya bot zaroori toh admin
 * @property {number} cooldown - Cooldown mein second
 * @property {number} limit - Amount limit jo use hota hai per eksekusi
 * @property {boolean} isEnabled - Kya plugin Active
 */

/**
 * @typedef {Object} Plugin
 * @property {PluginConfig} config - Config plugin
 * @property {PluginHandler} handler - Function handler plugin
 */

/**
 * @callback PluginHandler
 * @param {Object} m - Serialized message object
 * @param {Object} params - Parameter Extra
 * @param {Object} params.sock - Socket connection Baileys
 * @param {Object} params.store - Data store
 * @param {Object} params.config - Bot configuration
 * @param {Object} params.plugins - All loaded plugins
 * @returns {Promise<void>}
 */

/**
 * @typedef {Object} PluginStore
 * @property {Map<string, Plugin>} commands - Map command name ke plugin
 * @property {Map<string, string>} aliases - Map alias ke command name
 * @property {Map<string, Plugin[]>} categories - Map category ke array plugins
 */

/**
 * Collection save karne ke liye tamam plugins
 * @type {PluginStore}
 */
const pluginStore = {
  commands: new Map(),
  aliases: new Map(),
  categories: new Map(),
};

/**
 * Default config ke liye plugin
 * @type {PluginConfig}
 */
const defaultConfig = {
  name: "",
  alias: [],
  category: "uncategorized",
  description: "No description",
  usage: "",
  example: "",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  isAdmin: false,
  isBotAdmin: false,
  cooldown: 3,
  limit: 1,
  isEnabled: true,
};

const normalizePluginNames = (name) => {
  const values = Array.isArray(name) ? name : [name];
  return values
    .map((item) =>
      String(item || "")
        .trim()
        .toLowerCase(),
    )
    .filter(Boolean);
};

const normalizePluginAliases = (alias) => {
  const values = Array.isArray(alias) ? alias : alias ? [alias] : [];
  return values
    .map((item) =>
      String(item || "")
        .trim()
        .toLowerCase(),
    )
    .filter(Boolean);
};

const findRegisteredPluginByFilePath = (filePath) => {
  if (!filePath) {
    return null;
  }
  const resolvedFilePath = path.resolve(filePath);
  for (const plugin of new Set(pluginStore.commands.values())) {
    if (
      plugin?.filePath &&
      path.resolve(plugin.filePath) === resolvedFilePath
    ) {
      return plugin;
    }
  }
  return null;
};

const removePluginFromStore = (plugin) => {
  if (!plugin?.config) {
    return false;
  }
  const names = normalizePluginNames(plugin.config.name);
  const aliases = normalizePluginAliases(plugin.config.alias);
  const category = String(plugin.config.category || "").toLowerCase();
  for (const name of names) {
    pluginStore.commands.delete(name);
  }
  for (const alias of aliases) {
    pluginStore.aliases.delete(alias);
  }
  const categoryPlugins = pluginStore.categories.get(category);
  if (categoryPlugins) {
    const index = categoryPlugins.findIndex((item) => item === plugin);
    if (index !== -1) {
      categoryPlugins.splice(index, 1);
    }
  }
  return true;
};

/**
 * Loading ek plugin se file
 * @param {string} filePath - Path file mein plugin
 * @returns {Plugin|null} Plugin object ya null agar Failed
 * @example
 * const plugin = await loadPlugin('./plugins/main/ping.js');
 */
const { pathToFileURL } = require("url");

async function loadPlugin(filePath, bustCache = false) {
  try {
    const fileUrl =
      pathToFileURL(path.resolve(filePath)).href +
      (bustCache ? "?t=" + Date.now() : "");
    let plugin = await import(fileUrl);

    if ((!plugin.config || !plugin.handler) && plugin.default) {
      plugin = plugin.default;
    }

    if (!plugin.config || !plugin.handler) {
      return null;
    }

    if (typeof plugin.handler !== "function") {
      return null;
    }

    let pInfo = {
      config: { ...defaultConfig, ...plugin.config },
      handler: plugin.handler,
      filePath: filePath,
    };

    if (!pInfo.config.name) {
      pInfo.config.name = path.basename(filePath, path.extname(filePath));
    }

    return pInfo;
  } catch (error) {
    const fileName = path.basename(filePath);
    if (process.env.DEBUG_PLUGINS === "true" || true) {
      logger.error("plugin", `failed ${fileName} - ${error.message}`);
    }
    return null;
  }
}

/**
 * Mendaftarkan plugin ke store
 * @param {Plugin} plugin - Plugin ke liye registered
 * @returns {boolean} True agar Success
 */
function registerPlugin(plugin) {
  if (!plugin || !plugin.config || !plugin.config.name) {
    return false;
  }

  const { name, alias, category } = plugin.config;

  const names = normalizePluginNames(name);
  const aliases = normalizePluginAliases(alias);
  const primaryName = names[0];
  if (!primaryName) {
    return false;
  }

  for (const n of names) {
    pluginStore.commands.set(n, plugin);
  }

  for (const a of aliases) {
    pluginStore.aliases.set(a, primaryName);
  }

  const categoryLower = String(
    category || defaultConfig.category,
  ).toLowerCase();
  if (!pluginStore.categories.has(categoryLower)) {
    pluginStore.categories.set(categoryLower, []);
  }
  pluginStore.categories.get(categoryLower).push(plugin);

  return true;
}

function printPluginTable(plugins) {
  if (plugins.length === 0) return;

  const safeStr = (str) => {
    if (Array.isArray(str)) return str[0] || "";
    return String(str || "");
  };

  const grouped = {};
  plugins.forEach((p) => {
    const cat = safeStr(p.category);
    if (!grouped[cat]) grouped[cat] = 0;
    grouped[cat]++;
  });

  const sorted = Object.entries(grouped).sort((a, b) => b[1] - a[1]);
  const catCount = sorted.length;
  const TOP = 8;
  const top = sorted.slice(0, TOP);
  const rest = sorted.slice(TOP);
  const restTotal = rest.reduce((s, [, c]) => s + c, 0);

  const COL_W = 25;
  const pad = (cat, count, index) => {
    const label = String(cat).padEnd(12);
    return `${theme.colorizeCategory(label, index)} ${theme.pill(String(count), "accent")}`.padEnd(
      COL_W + 12,
    );
  };

  console.log("");
  console.log(
    `  ${theme.pill("plugins", "primary")} ${theme.rainbow(String(plugins.length))} ${theme.dim("total")} ${theme.border("│")} ${chalk.whiteBright(`${catCount} Category`)}`,
  );
  console.log(`  ${theme.borderFx("─".repeat(58))}`);

  for (let i = 0; i < top.length; i += 2) {
    const left = pad(top[i][0], top[i][1], i);
    const right =
      i + 1 < top.length ? pad(top[i + 1][0], top[i + 1][1], i + 1) : "";
    console.log(`  ${left}  ${theme.border("│")}  ${right}`);
  }

  if (rest.length > 0) {
    console.log(
      `  ${theme.dim(`+${rest.length} baqi`.padEnd(14))}${theme.pill(String(restTotal), "system")}`,
    );
  }

  console.log("");
}

/**
 * Loading tamam plugins se directory
 * @param {string} pluginsDir - Path ke directory plugins
 * @returns {number} Amount plugin jo Success loaded
 * @example
 * const count = loadPlugins('./haimiya-plugins');
 * console.log(`Loaded ${count} plugins`);
 */
async function loadPlugins(pluginsDir) {
  pluginStore.commands.clear();
  pluginStore.aliases.clear();
  pluginStore.categories.clear();

  let loadedCount = 0;
  const loadedPlugins = [];

  if (!fs.existsSync(pluginsDir)) {
    logger.warn("plugin", `directory not found: ${pluginsDir}`);
    return 0;
  }

  const categories = fs.readdirSync(pluginsDir);

  for (const category of categories) {
    const categoryPath = path.join(pluginsDir, category);

    if (!fs.statSync(categoryPath).isDirectory()) {
      if (category.endsWith(".js") && category !== "_index.js") {
        const plugin = await loadPlugin(categoryPath);
        if (plugin && registerPlugin(plugin)) {
          loadedCount++;
          loadedPlugins.push({
            name: plugin.config.name,
            category: "uncategorized",
          });
        }
      }
      continue;
    }

    const files = fs.readdirSync(categoryPath);

    for (const file of files) {
      if (!file.endsWith(".js") || file.startsWith("_")) continue;

      const filePath = path.join(categoryPath, file);
      const plugin = await loadPlugin(filePath);

      if (plugin) {
        if (
          !plugin.config.category ||
          plugin.config.category === "uncategorized"
        ) {
          plugin.config.category = category;
        }

        if (registerPlugin(plugin)) {
          loadedCount++;
          loadedPlugins.push({
            name: plugin.config.name,
            category: plugin.config.category,
          });
        }
      }
    }
  }

  // Detailed plugin/category table hidden to keep Terminal startup output compact.
  return loadedCount;
}

/**
 * Hasil kar raha hai plugin ki bunyad par Name ya alias
 * @param {string} name - Name command ya alias
 * @returns {Plugin|null} Plugin object ya null agar nahi mila
 * @example
 * const plugin = getPlugin('menu');
 * if (plugin) {
 * await plugin.handler(m, { sock, config });
 * }
 */
function getPlugin(name) {
  if (!name) return null;

  const nameLower = name.toLowerCase();

  if (pluginStore.commands.has(nameLower)) {
    return pluginStore.commands.get(nameLower);
  }

  if (pluginStore.aliases.has(nameLower)) {
    const commandName = pluginStore.aliases.get(nameLower);
    return pluginStore.commands.get(commandName);
  }

  return null;
}

/**
 * Hasil kar raha hai tamam plugins mein Category khaas
 * @param {string} category - Name Category
 * @returns {Plugin[]} Array plugins mein Category
 * @example
 * const ownerPlugins = getPluginsByCategory('owner');
 */
function getPluginsByCategory(category) {
  if (!category) return [];
  return pluginStore.categories.get(category.toLowerCase()) || [];
}

/**
 * Hasil kar raha hai tamam Category jo maujood hai
 * @returns {string[]} Array Name Category
 * @returns {string[]} Array Name Category
 */
function getCategories() {
  return Array.from(pluginStore.categories.keys());
}

/**
 * Hasil kar raha hai tamam plugins
 * @returns {Plugin[]} Array tamam plugins
 */
function getAllPlugins() {
  if (!pluginStore.commands.size) return __donorReg.all();
  return Array.from(pluginStore.commands.values());
}

/**
 * Hasil kar raha hai total Amount plugins
 * @returns {number} Total plugins
 */
function getPluginCount() {
  if (!pluginStore.commands.size) return __donorReg.count();
  return pluginStore.commands.size;
}

/**
 * Hasil kar raha hai tamam Name command aur alias as array (Cached)
 * @returns {string[]}
 */
function getAllCommandNames() {
  if (!pluginStore.commands.size) return __donorReg.commandNames();
  return [...pluginStore.commands.keys(), ...pluginStore.aliases.keys()];
}

/**
 * Hasil kar raha hai list command per Category ke liye menu
 * @returns {Object<string, string[]>} Object ke sath key Category aur value array command names
 */
function getCommandsByCategory() {
  if (!pluginStore.commands.size) return __donorReg.byCategory();
  const result = {};

  for (const [category, plugins] of pluginStore.categories.entries()) {
    result[category] = [];
    for (const p of plugins) {
      if (!p.config.isEnabled) continue;
      const names = Array.isArray(p.config.name)
        ? p.config.name
        : [p.config.name];
      result[category].push(...names);
    }
  }

  return result;
}

/**
 * Hasil kar raha hai info plugin ke liye help
 * @param {string} name - Name command
 * @returns {Object|null} Info plugin ya null
 */
function getPluginInfo(name) {
  const plugin = getPlugin(name);
  if (!plugin) return null;

  const { config } = plugin;

  return {
    name: config.name,
    alias: config.alias,
    category: config.category,
    description: config.description,
    usage: config.usage,
    example: config.example,
    isOwner: config.isOwner,
    isPremium: config.isPremium,
    cooldown: config.cooldown,
  };
}

/**
 * Reload single plugin
 * @param {string} name - Name command ke liye reload
 * @returns {boolean} True agar Success
 */
function reloadPlugin(name) {
  const plugin = getPlugin(name);
  if (!plugin || !plugin.filePath) return false;

  const category = plugin.config.category;

  pluginStore.commands.delete(name.toLowerCase());

  for (const alias of plugin.config.alias || []) {
    pluginStore.aliases.delete(alias.toLowerCase());
  }

  const categoryPlugins = pluginStore.categories.get(category.toLowerCase());
  if (categoryPlugins) {
    const index = categoryPlugins.findIndex((p) => p.config.name === name);
    if (index !== -1) {
      categoryPlugins.splice(index, 1);
    }
  }

  const newPlugin = loadPlugin(plugin.filePath);
  if (newPlugin && registerPlugin(newPlugin)) {
    logger.success("plugin", `reloaded: ${name}`);
    return true;
  }

  return false;
}

/**
 * Disable plugin
 * @param {string} name - Name command ke liye disable
 * @returns {boolean} True agar Success
 */
function disablePlugin(name) {
  const plugin = getPlugin(name);
  if (!plugin) return false;

  plugin.config.isEnabled = false;
  return true;
}

/**
 * Enable plugin
 * @param {string} name - Name command ke liye enable
 * @returns {boolean} True agar Success
 */
function enablePlugin(name) {
  const plugin = getPlugin(name);
  if (!plugin) return false;

  plugin.config.isEnabled = true;
  return true;
}

/**
 * Check karein kya plugin Active
 * @param {string} name - Name command
 * @returns {boolean} True agar plugin Active
 */
function isPluginEnabled(name) {
  const plugin = getPlugin(name);
  return plugin ? plugin.config.isEnabled : false;
}

async function hotReloadPlugin(filePath) {
  let primaryName = "";
  try {
    const plugin = await loadPlugin(filePath, true);
    if (!plugin) {
      return { success: false, error: "Nakaam to load plugin" };
    }

    const names = normalizePluginNames(plugin.config.name);
    primaryName = names[0] || "";

    const existingPlugin =
      findRegisteredPluginByFilePath(filePath) ||
      (primaryName ? pluginStore.commands.get(primaryName) : null);
    if (existingPlugin) {
      removePluginFromStore(existingPlugin);
    }

    if (registerPlugin(plugin)) {
      logger.success("plugin", `hot reloaded: ${primaryName}`);
      return { success: true, name: primaryName };
    }

    return { success: false, error: "Nakaam to register plugin" };
  } catch (error) {
    logger.error("plugin", `hot reload error: ${error.message}`);
    return { success: false, error: error.message };
  }
}

function unloadPlugin(name) {
  try {
    const nameLower = name.toLowerCase();
    let plugin = pluginStore.commands.get(nameLower);

    if (!plugin) {
      const commandName = pluginStore.aliases.get(nameLower);
      if (commandName) {
        plugin = pluginStore.commands.get(commandName);
      }
    }

    if (!plugin && /[\\/]/.test(name)) {
      plugin = findRegisteredPluginByFilePath(name);
    }

    if (!plugin) {
      return { success: false, error: "Plugin not found" };
    }

    const names = normalizePluginNames(plugin.config.name);
    const primaryName = names[0] || nameLower;

    removePluginFromStore(plugin);

    if (plugin.filePath) {
      try {
        // require.cache removed
      } catch {}
    }

    logger.warn("plugin", `unloaded: ${primaryName}`);
    return { success: true, name: primaryName };
  } catch (error) {
    logger.error("plugin", `unload error: ${error.message}`);
    return { success: false, error: error.message };
  }
}



Object.defineProperty(__hmExports, "loadPlugin", { enumerable: true, get: () => loadPlugin });
Object.defineProperty(__hmExports, "loadPlugins", { enumerable: true, get: () => loadPlugins });
Object.defineProperty(__hmExports, "registerPlugin", { enumerable: true, get: () => registerPlugin });
Object.defineProperty(__hmExports, "getPlugin", { enumerable: true, get: () => getPlugin });
Object.defineProperty(__hmExports, "getPluginsByCategory", { enumerable: true, get: () => getPluginsByCategory });
Object.defineProperty(__hmExports, "getCategories", { enumerable: true, get: () => getCategories });
Object.defineProperty(__hmExports, "getAllPlugins", { enumerable: true, get: () => getAllPlugins });
Object.defineProperty(__hmExports, "getPluginCount", { enumerable: true, get: () => getPluginCount });
Object.defineProperty(__hmExports, "getCommandsByCategory", { enumerable: true, get: () => getCommandsByCategory });
Object.defineProperty(__hmExports, "getPluginInfo", { enumerable: true, get: () => getPluginInfo });
Object.defineProperty(__hmExports, "reloadPlugin", { enumerable: true, get: () => reloadPlugin });
Object.defineProperty(__hmExports, "disablePlugin", { enumerable: true, get: () => disablePlugin });
Object.defineProperty(__hmExports, "enablePlugin", { enumerable: true, get: () => enablePlugin });
Object.defineProperty(__hmExports, "isPluginEnabled", { enumerable: true, get: () => isPluginEnabled });
Object.defineProperty(__hmExports, "hotReloadPlugin", { enumerable: true, get: () => hotReloadPlugin });
Object.defineProperty(__hmExports, "unloadPlugin", { enumerable: true, get: () => unloadPlugin });
Object.defineProperty(__hmExports, "pluginStore", { enumerable: true, get: () => pluginStore });
Object.defineProperty(__hmExports, "defaultConfig", { enumerable: true, get: () => defaultConfig });
Object.defineProperty(__hmExports, "getAllCommandNames", { enumerable: true, get: () => getAllCommandNames });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
