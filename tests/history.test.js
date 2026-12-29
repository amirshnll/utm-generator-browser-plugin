const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const scripts = ['browser-compat.js', 'history.js'].map(name =>
  fs.readFileSync(path.join(__dirname, '../src/js', name), 'utf8'));
const legacy = { link: 'https://example.org/?utm_source=old&ref=a%20b#start', timestamp: 123 };

function extension(api) {
  const local = {};
  const sync = { language: 'fa', customParams: [{ name: 'ref', value: 'x' }] };
  const runtime = {};
  const calls = [];
  const failures = new Set();

  function area(name, data) {
    function call(method, perform) {
      return (arg, callback) => {
        const operation = name + '.' + method;
        calls.push(operation);
        const run = () => {
          if (failures.has(operation)) throw new Error(operation);
          return structuredClone(perform(structuredClone(arg)));
        };
        if (api === 'browser') return Promise.resolve().then(run);
        queueMicrotask(() => {
          let result;
          try {
            result = run();
          } catch (error) {
            runtime.lastError = error;
          }
          callback(result);
          delete runtime.lastError;
        });
      };
    }
    return {
      get: call('get', keys => Object.fromEntries([].concat(keys)
        .filter(key => key in data).map(key => [key, data[key]]))),
      set: call('set', items => { Object.assign(data, items); }),
      remove: call('remove', key => { delete data[key]; })
    };
  }

  function open() {
    const storage = { local: area('local', local), sync: area('sync', sync) };
    const window = { [api]: { storage, runtime } };
    const context = vm.createContext({ window });
    for (const script of scripts) vm.runInContext(script, context);
    return window.LinkHistory;
  }
  return { local, sync, open, failures, calls };
}

for (const api of ['browser', 'chrome']) {
  test(api + ' migrates before removing only history and queues fast submissions', async () => {
    const { sync, local, calls, open } = extension(api);
    const settings = structuredClone(sync);
    sync.history = [legacy];
    const popup = open();
    const [initial] = await Promise.all([popup.list(), popup.add('https://example.org/new')]);
    assert.deepEqual(structuredClone(initial), [legacy]);
    assert.deepEqual(local.history[1], legacy);
    assert.deepEqual(sync, settings);
    assert.deepEqual(calls, ['local.get', 'sync.get', 'local.set', 'sync.remove', 'local.get', 'local.set']);
  });

  test(api + ' keeps the newest ten links locally and supports removal and clear', async () => {
    const { sync, local, open, calls } = extension(api);
    const popup = open();
    const links = Array.from({ length: 12 }, (_, i) => 'https://example.org/' + i);
    await Promise.all(links.map(link => popup.add(link)));
    assert.deepEqual(local.history.map(item => item.link), links.slice(-10).reverse());
    const item = local.history[3];
    await popup.remove(item);
    assert.equal(local.history.length, 9);
    assert.ok(!local.history.some(entry => entry.link === item.link));
    await popup.clear();
    assert.deepEqual(local.history, []);
    assert.ok(!('history' in sync));
    assert.ok(!calls.includes('sync.set'));
  });

  for (const operation of ['local.get', 'local.set']) {
    test(api + ' preserves the original if ' + operation + ' fails', async () => {
      const { sync, local, failures, open, calls } = extension(api);
      sync.history = [legacy];
      failures.add(operation);
      const popup = open();
      await assert.rejects(popup.list(), { message: operation });
      assert.deepEqual(sync.history, [legacy]);
      assert.ok(!calls.includes('sync.remove'));
      failures.clear();
      await popup.list();
      assert.deepEqual(local.history, [legacy]);
      assert.ok(!('history' in sync));
    });
  }

  test(api + ' retries cleanup without resurrecting cleared links', async () => {
    const { sync, local, failures, open } = extension(api);
    sync.history = [legacy];
    failures.add('sync.remove');
    const popup = open();
    await popup.list();
    assert.deepEqual(local.history, [legacy]);
    assert.deepEqual(sync.history, [legacy]);
    await popup.clear();
    failures.clear();
    assert.equal((await open().list()).length, 0);
    assert.deepEqual(local.history, []);
    assert.ok(!('history' in sync));
  });

  test(api + ' saves while sync is unavailable, then imports once', async () => {
    const { sync, local, failures, open } = extension(api);
    sync.history = [legacy];
    failures.add('sync.get');
    const newLink = 'https://example.org/new';
    await open().add(newLink);
    assert.equal(local.history[0].link, newLink);
    assert.deepEqual(sync.history, [legacy]);
    failures.clear();
    await open().list();
    assert.deepEqual(local.history.map(item => item.link), [newLink, legacy.link]);
    sync.history = [legacy];
    await open().list();
    assert.equal(local.history.length, 2);
    assert.ok(!('history' in sync));
  });
}
