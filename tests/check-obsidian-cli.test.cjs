'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { check } = require('../dot_config/kilo/tools/check-obsidian-cli.cjs');

const skillCommit = 'a'.repeat(40);
const helpCommit = 'b'.repeat(40);
const skill = `---\nmetadata:\n  upstream-commit: ${skillCommit}\n  upstream-help-commit: ${helpCommit}\n---\n`;

test('compares both files with their pinned commits, not unrelated repository changes', () => {
    const calls = [];
    const results = check(skill, (repo, file, ref) => {
        calls.push({ repo, file, ref });
        return repo.endsWith('obsidian-help') ? 'help-blob' : 'skill-blob';
    });
    assert.deepEqual(results.map((result) => result.changed), [false, false]);
    assert.deepEqual(calls.map((call) => call.ref), [skillCommit, undefined, helpCommit, undefined]);
    assert.match(calls[0].file, /obsidian-cli\/SKILL\.md$/);
    assert.match(calls[2].file, /Obsidian CLI\.md$/);
});

test('reports independent skill and documentation changes', () => {
    for (const changedRepo of ['obsidian-skills', 'obsidian-help']) {
        const results = check(skill, (repo, _file, ref) =>
            repo.endsWith(changedRepo) && !ref ? 'new' : 'old');
        assert.deepEqual(results.map((result) => result.changed),
            changedRepo === 'obsidian-skills' ? [true, false] : [false, true]);
    }
});

test('fails on invalid metadata and upstream errors rather than reporting no changes', () => {
    assert.throws(() => check(skill.replace(helpCommit, 'invalid'), () => 'blob'), /upstream-help-commit/);
    assert.throws(() => check(skill.replace('---\n', ''), () => 'blob'), /frontmatter/);
    assert.throws(() => check(skill, () => { throw new Error('network unavailable'); }), /network unavailable/);
});
