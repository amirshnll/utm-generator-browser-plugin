(function (global) {
  const { storageCall } = global.ExtCompat;
  const limit = 10;
  let queue = Promise.resolve();
  let checkedSync = false;
  let migrationPending = false;

  function entries(value) {
    if (!Array.isArray(value)) return [];
    return value.filter(item => item && typeof item.link === 'string' &&
      Number.isFinite(item.timestamp)).slice(0, limit);
  }

  async function read() {
    const local = await storageCall('local', 'get', ['history', 'historyMigrationPending']);
    const history = entries(local.history);
    if (checkedSync) return history;

    // An existing local list, even an empty one, takes precedence after migration.
    migrationPending = local.history === undefined || local.historyMigrationPending === true;
    let legacy;
    try {
      legacy = await storageCall('sync', 'get', 'history');
    } catch {
      // New links can still be saved locally. Retry migration on the next popup.
      checkedSync = true;
      return history;
    }

    if (migrationPending && (legacy.history !== undefined || local.historyMigrationPending)) {
      history.push(...entries(legacy.history));
      history.sort((a, b) => b.timestamp - a.timestamp);
      history.splice(limit);
      await storageCall('local', 'set', { history, historyMigrationPending: false });
    }

    migrationPending = false;
    checkedSync = true;
    if (legacy.history !== undefined) {
      // A failed cleanup is retried on open, without reimporting deleted links.
      await storageCall('sync', 'remove', 'history').catch(() => {
        console.warn('Could not remove legacy link history from browser sync.');
      });
    }
    return history;
  }

  // Serialize popup actions so a quick submit or clear cannot race the import.
  function run(change) {
    const result = queue.then(async () => {
      const history = await read();
      if (change) {
        change(history);
        const pending = migrationPending && history.length > 0;
        await storageCall('local', 'set', { history, historyMigrationPending: pending });
        migrationPending = pending;
      }
      return history;
    });
    queue = result.catch(() => {});
    return result;
  }

  global.LinkHistory = {
    list: () => run(),
    add(link) {
      const entry = { link, timestamp: Date.now() };
      return run(history => {
        history.unshift(entry);
        history.splice(limit);
      });
    },
    remove(item) {
      return run(history => {
        const index = history.findIndex(entry =>
          entry.link === item.link && entry.timestamp === item.timestamp);
        if (index !== -1) history.splice(index, 1);
      });
    },
    clear: () => run(history => { history.length = 0; })
  };
})(window);
