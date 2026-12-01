'use strict';

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const tool = path.join(__dirname, '..', 'dot_config', 'kilo', 'tools', 'change-audit.cjs');

function run(...args) {
    return spawnSync(process.execPath, [tool, ...args], { encoding: 'utf8' });
}

function fixture() {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'change-audit-'));
    const root = path.join(dir, 'vault');
    fs.mkdirSync(path.join(root, 'Notes'), { recursive: true });
    fs.mkdirSync(path.join(root, '.git'));
    fs.writeFileSync(path.join(root, 'Notes', 'a.md'), 'alpha\n');
    fs.writeFileSync(path.join(root, 'Notes', 'b.md'), 'beta\n');
    fs.writeFileSync(path.join(root, 'Scratch.html'), '<p>x</p>');
    fs.writeFileSync(path.join(root, '.git', 'HEAD'), 'ref\n');
    return { root, snap: path.join(dir, 'snap.json') };
}

test('reports no changes and exits 0 for an untouched tree', () => {
    const { root, snap } = fixture();
    assert.equal(run('snapshot', '--root', root, '--out', snap).status, 0);
    const result = run('diff', '--snapshot', snap);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /0 changed, 0 unapproved/);
});

test('flags an unapproved content change even when size is unchanged', () => {
    const { root, snap } = fixture();
    run('snapshot', '--root', root, '--out', snap);
    fs.writeFileSync(path.join(root, 'Notes', 'a.md'), 'alphX\n');
    fs.writeFileSync(path.join(root, '.git', 'HEAD'), 'changed\n');
    const result = run('diff', '--snapshot', snap);
    assert.equal(result.status, 1);
    assert.match(result.stdout, /UNAPPROVED modified Notes\/a\.md/);
    assert.doesNotMatch(result.stdout, /\.git/);
});

test('accepts approved files and folders but still reports other changes', () => {
    const { root, snap } = fixture();
    run('snapshot', '--root', root, '--out', snap);
    fs.rmSync(path.join(root, 'Scratch.html'));
    fs.writeFileSync(path.join(root, 'Notes', 'new.md'), 'new');
    fs.writeFileSync(path.join(root, 'Notes', 'b.md'), 'beta edited\n');
    const approved = run('diff', '--snapshot', snap, '--allow', 'Scratch.html', '--allow', 'Notes/');
    assert.equal(approved.status, 0, approved.stdout);
    assert.match(approved.stdout, /approved removed Scratch\.html/);
    const partial = run('diff', '--snapshot', snap, '--allow', 'Scratch.html');
    assert.equal(partial.status, 1);
    assert.match(partial.stdout, /UNAPPROVED added Notes\/new\.md/);
    assert.match(partial.stdout, /2 unapproved/);
});

test('rejects missing arguments with exit 2', () => {
    assert.equal(run('snapshot').status, 2);
    assert.equal(run('bogus').status, 2);
});
