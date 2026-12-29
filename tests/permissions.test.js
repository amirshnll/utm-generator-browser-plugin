const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

for (const file of ['src/manifest.json', 'manifests/firefox.json']) {
  test(file + ' only requests storage and temporary active tab access', () => {
    const manifest = require('../' + file);
    assert.deepEqual(manifest.permissions.slice().sort(), ['activeTab', 'storage']);
    for (const key of ['host_permissions', 'optional_host_permissions', 'optional_permissions', 'content_scripts']) {
      assert.deepEqual(manifest[key] || [], []);
    }
  });
}

const source = fs.readFileSync(path.join(__dirname, '../src/js/browser-compat.js'), 'utf8');
for (const api of ['browser', 'chrome']) {
  test(api + ' queries only the current active tab and returns web URLs', async () => {
    const calls = [];
    let results = [{ url: 'https://example.org/page?utm_source=new#section' }];
    const tabs = {
      query(query, done) {
        calls.push({ ...query });
        if (api === 'browser') return Promise.resolve(results);
        done(results);
      }
    };
    const window = { [api]: { tabs, runtime: {} } };
    vm.runInNewContext(source, { window });
    assert.equal(calls.length, 0);
    assert.equal(await window.ExtCompat.getActiveTabUrl(), results[0].url);
    assert.deepEqual(calls, [{ active: true, currentWindow: true }]);
    for (results of [[], [{}], [{ url: 'chrome://settings/' }], [{ url: 'about:config' }]]) {
      assert.equal(await window.ExtCompat.getActiveTabUrl(), '');
    }
  });
}
