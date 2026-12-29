(function (global) {
  const { browser, chrome } = global;
  const rawApi = browser || chrome;

  // Preserve Chrome errors so a failed local write cannot trigger sync cleanup.
  function chromeCall(invoke) {
    return new Promise((resolve, reject) => {
      invoke(result => {
        const error = chrome.runtime.lastError;
        if (error) reject(new Error(error.message));
        else resolve(result);
      });
    });
  }

  const compat = {
    getURL(path) {
      if (rawApi && rawApi.runtime && rawApi.runtime.getURL) {
        return rawApi.runtime.getURL(path);
      }

      return path;
    },

    getUILanguage() {
      try {
        if (rawApi && rawApi.i18n && rawApi.i18n.getUILanguage) {
          return rawApi.i18n.getUILanguage() || 'en';
        }
      } catch (error) {
      }

      return 'en';
    },

    getMessage(key) {
      try {
        if (rawApi && rawApi.i18n && rawApi.i18n.getMessage) {
          return rawApi.i18n.getMessage(key) || '';
        }
      } catch (error) {
      }

      return '';
    },

    async localGet(keys) {
      if (browser) return browser.storage.local.get(keys);
      return chromeCall(done => chrome.storage.local.get(keys, done));
    },

    async localSet(items) {
      if (browser) return browser.storage.local.set(items);
      return chromeCall(done => chrome.storage.local.set(items, done));
    },

    async syncGet(keys) {
      if (browser) return browser.storage.sync.get(keys);
      return chromeCall(done => chrome.storage.sync.get(keys, done));
    },

    async syncSet(items) {
      if (browser) return browser.storage.sync.set(items);
      return chromeCall(done => chrome.storage.sync.set(items, done));
    },

    async removeSyncedHistory() {
      if (browser) return browser.storage.sync.remove('history');
      return chromeCall(done => chrome.storage.sync.remove('history', done));
    },

    storageGet(keys, callback) {
      compat.syncGet(keys).then(
        (result) => callback(result || {}),
        () => callback({})
      );
    },

    storageSet(items, callback) {
      const done = typeof callback === 'function' ? callback : function () {};
      compat.syncSet(items).then(done, done);
    },

    async getActiveTabUrl() {
      const query = { active: true, currentWindow: true };
      const [tab] = browser
        ? await browser.tabs.query(query)
        : await chromeCall(done => chrome.tabs.query(query, done));
      return tab && tab.url && /^https?:\/\//i.test(tab.url) ? tab.url : '';
    },

    openOptionsPage() {
      if (!rawApi || !rawApi.runtime || !rawApi.runtime.openOptionsPage) {
        return;
      }

      try {
        const maybePromise = rawApi.runtime.openOptionsPage();
        if (maybePromise && typeof maybePromise.catch === 'function') {
          maybePromise.catch(function () {});
        }
      } catch (error) {
      }
    }
  };

  global.ExtCompat = compat;
})(window);
