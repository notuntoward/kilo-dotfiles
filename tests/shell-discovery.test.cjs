'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.resolve(__dirname, '../dot_copilot/extensions/direct-git-bash-user/extension.mjs'), 'utf8');
const discovery = source.slice(source.indexOf('const maxOutputBytes'), source.indexOf('function isDirectory'));

function discover(env, files) {
    const paths = path.win32;
    const existing = new Set(files.map((file) => paths.resolve(file).toLowerCase()));
    return vm.runInNewContext(`${discovery}\ndiscoverBashExecutable();`, {
        process: { platform: 'win32', env },
        ...paths,
        statSync(file) {
            if (!existing.has(paths.resolve(file).toLowerCase())) throw new Error('not found');
            return { isFile: () => true };
        },
        accessSync() {},
        fsConstants: { X_OK: 1 },
    });
}

test('prefers Git for Windows over MSYS PATH and honors an explicit override', () => {
    const gitBash = 'C:\\Program Files\\Git\\bin\\bash.exe';
    const msysBash = 'C:\\msys\\usr\\bin\\bash.exe';
    const env = { ProgramFiles: 'C:\\Program Files', PATH: 'C:\\msys\\usr\\bin', PATHEXT: '.EXE;.CMD' };
    assert.equal(discover(env, [gitBash, msysBash]), gitBash);
    assert.equal(discover({ ...env, COPILOT_POSIX_BASH: msysBash }, [gitBash, msysBash]), msysBash);
});
