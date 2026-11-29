'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const helper = path.resolve(__dirname, '../dot_config/kilo/tools/publish.cjs');

function fixture(callback) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kilo-publish-test-'));
    const home = path.join(dir, 'home');
    fs.mkdirSync(home);
    const env = { ...process.env, HOME: home, USERPROFILE: home };
    function run(command, args, cwd = dir) {
        const result = spawnSync(command, args, { cwd, env, encoding: 'utf8', timeout: 60000 });
        if (result.error) throw result.error;
        return result;
    }
    function git(cwd, ...args) {
        const result = run('git', args, cwd);
        assert.equal(result.status, 0, result.stderr);
        return result.stdout.trim();
    }
    function init(name) {
        const repo = path.join(dir, name);
        const bare = path.join(dir, `${name}.git`);
        fs.mkdirSync(repo);
        git(dir, 'init', '--bare', '--initial-branch=main', bare);
        git(repo, 'init', '--initial-branch=main');
        git(repo, 'config', 'user.name', 'Fixture');
        git(repo, 'config', 'user.email', 'fixture@example.com');
        git(repo, 'remote', 'add', 'origin', bare);
        fs.writeFileSync(path.join(repo, 'file.txt'), 'initial\n');
        git(repo, 'add', 'file.txt');
        git(repo, 'commit', '-m', 'Create fixture', '-m', 'Create the fixture.');
        git(repo, 'push', '-u', 'origin', 'main');
        return { repo, bare };
    }
    function commit(repo, text, subject = 'Change fixture', overview = 'Change the fixture.') {
        fs.writeFileSync(path.join(repo, 'file.txt'), text);
        git(repo, 'add', 'file.txt');
        git(repo, 'commit', '-m', subject, '-m', overview);
    }
    function topic(repo) {
        git(repo, 'checkout', '-b', 'topic');
        git(repo, 'push', '-u', 'origin', 'topic');
    }
    try { callback({ dir, run, git, init, topic, commit }); }
    finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

test('plans and pushes an upstream topic, verifying the remote tip without exposing email', () => fixture(({ run, git, init, topic, commit }) => {
    const { repo, bare } = init('normal');
    topic(repo);
    commit(repo, 'changed\n');
    fs.writeFileSync(path.join(repo, 'untracked.txt'), 'leftover');
    const plan = run(process.execPath, [helper, 'plan', '--repo', repo]);
    assert.equal(plan.status, 0, plan.stderr);
    assert.match(plan.stdout, /ahead 1, behind 0/);
    assert.match(plan.stdout, /untracked\.txt/);
    assert.doesNotMatch(plan.stdout, /fixture@example\.com/);
    const unchecked = run(process.execPath, [helper, 'push', '--repo', repo, '--check', 'missing']);
    assert.match(unchecked.stderr, /specified required check is not reusable/);
    assert.notEqual(git(repo, 'rev-parse', 'HEAD'), git(repo, '--git-dir', bare, 'rev-parse', 'refs/heads/topic'));
    const result = run(process.execPath, [helper, 'push', '--repo', repo]);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /Verified origin\/topic/);
    assert.equal(git(repo, 'rev-parse', 'HEAD'), git(repo, '--git-dir', bare, 'rev-parse', 'refs/heads/topic'));
}));

test('refuses unknown default protection, unpublished tags and notes, and flagged commits', () => fixture(({ run, git, init, topic, commit }) => {
    const { repo } = init('guards');
    commit(repo, 'default\n');
    const publish = () => run(process.execPath, [helper, 'push', '--repo', repo]);
    assert.match(publish().stderr, /Default branch publication requires the agent-admin workflow/);
    git(repo, 'checkout', '-b', 'alias');
    git(repo, 'branch', '--set-upstream-to', 'origin/main');
    assert.match(publish().stderr, /Default branch publication requires the agent-admin workflow/);
    git(repo, 'checkout', 'main');
    topic(repo);
    commit(repo, 'topic\n');
    git(repo, 'tag', 'unpublished');
    assert.match(publish().stderr, /Unpublished tags or notes/);
    git(repo, 'tag', '-d', 'unpublished');
    git(repo, 'notes', 'add', '-m', 'fixture note');
    assert.match(publish().stderr, /Unpublished tags or notes/);
    git(repo, 'notes', 'remove');
    git(repo, 'update-ref', '-d', 'refs/notes/commits');
    commit(repo, 'attribution\n', 'Change fixture', 'Generated with Copilot');
    assert.match(publish().stderr, /AI attribution or branding/);
}));

test('refuses diverged histories and continues independent repositories after a failure', () => fixture(({ dir, run, git, init, topic, commit }) => {
    const first = init('first');
    topic(first.repo);
    const other = path.join(dir, 'other');
    git(dir, 'clone', '--branch', 'topic', first.bare, other);
    git(other, 'config', 'user.name', 'Fixture');
    git(other, 'config', 'user.email', 'fixture@example.com');
    commit(first.repo, 'local\n');
    commit(other, 'remote\n');
    git(other, 'push');
    const second = init('second');
    topic(second.repo);
    commit(second.repo, 'publish\n');
    const result = run(process.execPath, [helper, 'push', '--repo', first.repo, '--repo', second.repo]);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /ahead or diverged/);
    assert.match(result.stdout, /Verified origin\/topic/);
    assert.equal(git(second.repo, 'rev-parse', 'HEAD'), git(second.repo, '--git-dir', second.bare, 'rev-parse', 'refs/heads/topic'));
}));
