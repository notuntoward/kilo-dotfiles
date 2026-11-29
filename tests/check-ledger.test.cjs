'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const helper = path.resolve(__dirname, '../dot_config/kilo/tools/check-ledger.cjs');

function fixture(callback) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kilo-ledger-test-'));
    const repo = path.join(dir, 'repo');
    const home = path.join(dir, 'home');
    fs.mkdirSync(repo);
    fs.mkdirSync(home);
    const env = { ...process.env, HOME: home, USERPROFILE: home };
    function run(command, args, cwd = repo) {
        const result = spawnSync(command, args, { cwd, env, encoding: 'utf8', timeout: 60000 });
        if (result.error) throw result.error;
        return result;
    }
    function git(cwd, ...args) {
        const result = run('git', args, cwd);
        assert.equal(result.status, 0, result.stderr);
    }
    function init(cwd) {
        git(cwd, 'init');
        git(cwd, 'config', 'user.name', 'Fixture');
        git(cwd, 'config', 'user.email', 'fixture@example.com');
        fs.writeFileSync(path.join(cwd, 'tracked.txt'), 'initial\n');
        git(cwd, 'add', 'tracked.txt');
        git(cwd, 'commit', '-m', 'Create fixture', '-m', 'Create a test fixture.');
    }
    try {
        init(repo);
        callback({ dir, repo, run, git, init });
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
}

test('reuses an exact pass, invalidates untracked changes, and never records a failure', () => fixture(({ repo, run, git }) => {
    const check = (...args) => run(process.execPath, [helper, ...args]);
    const command = ['run', '--name', 'unit', '--', process.execPath, '-e', 'console.log("ok")'];
    assert.equal(check(...command).status, 0);
    assert.match(check('lookup', '--name', 'unit').stdout, /reusable/);
    fs.writeFileSync(path.join(repo, 'tracked.txt'), 'updated\n');
    assert.equal(check(...command).status, 0);
    git(repo, 'add', 'tracked.txt');
    git(repo, 'commit', '-m', 'Update fixture', '-m', 'Update the test fixture.');
    assert.match(check('lookup', '--name', 'unit').stdout, /reusable/);
    assert.match(check('lookup', '--name', 'unit', '--', process.execPath, '-e', 'different').stdout, /miss/);
    fs.writeFileSync(path.join(repo, 'new.txt'), 'new input');
    assert.match(check('lookup', '--name', 'unit').stdout, /miss/);
    const failure = check('run', '--name', 'unit', '--', process.execPath, '-e', 'console.error("fixture failure");process.exit(3)');
    assert.notEqual(failure.status, 0);
    assert.match(failure.stderr, /fixture failure/);
    fs.unlinkSync(path.join(repo, 'new.txt'));
    assert.match(check('lookup', '--name', 'unit').stdout, /miss/);
}));

test('does not record a check that changes its own inputs', () => fixture(({ run }) => {
    const check = (...args) => run(process.execPath, [helper, ...args]);
    const result = check('run', '--name', 'mutating', '--', process.execPath, '-e',
        'require("fs").writeFileSync("new-input.txt","changed")');
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Inputs changed during mutating/);
    assert.match(check('lookup', '--name', 'mutating').stdout, /miss/);
}));

test('invalidates changed artifacts and linked local source', () => fixture(({ dir, repo, run, init }) => {
    const peer = path.join(dir, 'peer');
    fs.mkdirSync(peer);
    init(peer);
    const modules = path.join(repo, 'node_modules');
    fs.mkdirSync(modules);
    fs.symlinkSync(peer, path.join(modules, 'commons'), process.platform === 'win32' ? 'junction' : 'dir');
    fs.writeFileSync(path.join(repo, '.gitignore'), 'node_modules/\nartifact.js\n');
    const artifact = path.join(repo, 'artifact.js');
    fs.writeFileSync(artifact, 'one');
    const check = (...args) => run(process.execPath, [helper, ...args]);
    assert.equal(check('run', '--name', 'build', '--artifact', artifact, '--', process.execPath, '-e', '').status, 0);
    assert.match(check('lookup', '--name', 'build').stdout, /reusable/);
    fs.writeFileSync(artifact, 'two');
    assert.match(check('lookup', '--name', 'build').stdout, /miss/);
    assert.equal(check('run', '--name', 'build', '--artifact', artifact, '--', process.execPath, '-e', '').status, 0);
    fs.writeFileSync(path.join(peer, 'untracked.txt'), 'new linked input');
    assert.match(check('lookup', '--name', 'build').stdout, /miss/);
    assert.equal(check('run', '--name', 'build', '--artifact', artifact, '--', process.execPath, '-e', '').status, 0);
    fs.unlinkSync(artifact);
    const missing = check('lookup', '--name', 'build');
    assert.notEqual(missing.status, 0);
    assert.match(missing.stderr, /miss/);
}));
