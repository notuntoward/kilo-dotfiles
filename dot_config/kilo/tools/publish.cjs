#!/usr/bin/env node
'use strict';

const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { findViolation } = require('../hooks/ai-attribution.cjs');

function run(command, args, cwd, allowFailure = false) {
    const result = spawnSync(command, args, { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    if (result.error) throw result.error;
    if (!allowFailure && result.status !== 0) {
        throw new Error(`${command} failed (exit ${result.status ?? result.signal}): ${(result.stderr || result.stdout).trim()}`);
    }
    return result;
}

function git(repo, ...args) {
    return run('git', args, repo).stdout.trim();
}

function optionalGit(repo, ...args) {
    const result = run('git', args, repo, true);
    if (result.status === 1) return '';
    if (result.status !== 0) throw new Error(`git ${args[0]} failed: ${result.stderr.trim()}`);
    return result.stdout.trim();
}

function redact(value) {
    return value.replace(/https?:\/\/[^\s]+/gi, '[URL]').replace(/[^\s<>]+@[^\s<>]+/g, '[email]');
}

function parse(args) {
    const mode = args.shift();
    if (!['plan', 'push'].includes(mode)) throw new Error('Expected plan or push.');
    const options = { mode, repos: [], checks: [] };
    while (args.length) {
        const arg = args.shift();
        if (!['--repo', '--check'].includes(arg) || !args.length) throw new Error(`Invalid argument: ${arg}`);
        const value = args.shift();
        if (arg === '--repo') options.repos.push(path.resolve(value));
        else options.checks.push(value);
    }
    if (!options.repos.length) throw new Error('At least one --repo is required.');
    return options;
}

function defaultBranch(repo, remote) {
    const text = git(repo, 'ls-remote', '--symref', remote, 'HEAD');
    const match = text.match(/^ref: refs\/heads\/([^\r\n\t]+)\s+HEAD$/m);
    if (!match) throw new Error(`Cannot determine ${remote}'s default branch.`);
    return match[1];
}

function protection(repo, remote, branch) {
    const url = git(repo, 'remote', 'get-url', remote);
    const match = url.match(/^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)([^/]+)\/([^/]+?)(?:\.git)?$/i);
    if (!match) return 'unknown (non-GitHub remote)';
    const endpoint = `repos/${match[1]}/${match[2]}/branches/${encodeURIComponent(branch)}`;
    const result = run('gh', ['api', endpoint, '--jq', '.protected'], repo, true);
    const rules = run('gh', ['api', `repos/${match[1]}/${match[2]}/rules/branches/${encodeURIComponent(branch)}`, '--jq', 'length'], repo, true);
    if (result.status !== 0 || !/^(true|false)$/.test(result.stdout.trim())
        || rules.status !== 0 || !/^\d+$/.test(rules.stdout.trim())) return 'unknown (GitHub query failed)';
    return result.stdout.trim() === 'true' || Number(rules.stdout.trim()) > 0 ? 'protected' : 'unprotected';
}

function identitySource(repo, key, override) {
    if (process.env[override]) return `environment ${override}`;
    const value = optionalGit(repo, 'config', '--show-origin', '--get', key);
    if (!value && key === 'user.email' && process.env.EMAIL) return 'environment EMAIL';
    return value ? value.split(/\s+/)[0] : 'unset';
}

function identityName(repo, variable) {
    const ident = git(repo, 'var', variable);
    const match = ident.match(/^(.*) <[^>]+> \d+ [+-]\d+$/);
    if (!match) throw new Error(`Cannot parse ${variable}.`);
    return redact(match[1]);
}

function bounded(text, limit = 12) {
    const lines = text.split(/\r?\n/).filter(Boolean);
    const shown = lines.slice(0, limit).map((line) => line.length > 180 ? `${line.slice(0, 180)}...` : line);
    if (lines.length > limit) shown.push(`... ${lines.length - limit} more lines`);
    return shown.join('\n') || '(none)';
}

function unpublishedRefs(repo, remote) {
    const local = git(repo, 'for-each-ref', '--format=%(objectname) %(refname)', 'refs/tags', 'refs/notes');
    const remoteRefs = git(repo, 'ls-remote', '--refs', remote, 'refs/tags/*', 'refs/notes/*');
    const remoteMap = new Map(remoteRefs.split(/\r?\n/).filter(Boolean).map((line) => {
        const [hash, name] = line.split(/\s+/);
        return [name, hash];
    }));
    return local.split(/\r?\n/).filter(Boolean).map((line) => line.split(' '))
        .filter(([hash, name]) => remoteMap.get(name) !== hash).map(([, name]) => name);
}

function inspect(repo, options) {
    const root = git(repo, 'rev-parse', '--show-toplevel');
    const branch = git(repo, 'branch', '--show-current');
    if (!branch) throw new Error('Detached HEAD is not publishable.');
    const upstream = git(repo, 'rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{upstream}');
    const remote = git(repo, 'config', '--get', `branch.${branch}.remote`);
    const merge = git(repo, 'config', '--get', `branch.${branch}.merge`);
    if (!merge.startsWith('refs/heads/') || remote === '.') throw new Error('Upstream must be a remote branch.');
    if (git(repo, 'remote', 'get-url', remote) !== git(repo, 'remote', 'get-url', '--push', remote)) {
        throw new Error('Fetch and push URLs differ; inspect the destination manually.');
    }
    run('git', ['fetch', '--no-tags', remote], repo);
    const remoteTip = git(repo, 'ls-remote', '--heads', remote, merge).split(/\s+/)[0];
    if (!remoteTip || remoteTip !== git(repo, 'rev-parse', upstream)) {
        throw new Error('Fetched upstream does not match the remote branch.');
    }
    const head = git(repo, 'rev-parse', 'HEAD');
    const [behind, ahead] = git(repo, 'rev-list', '--left-right', '--count', `${upstream}...HEAD`).split(/\s+/).map(Number);
    const defaultName = defaultBranch(repo, remote);
    const protectionStatus = protection(repo, remote, defaultName);
    const refs = unpublishedRefs(repo, remote);
    const commits = git(repo, 'rev-list', `${upstream}..HEAD`).split(/\r?\n/).filter(Boolean).map((sha) => {
        const message = git(repo, 'show', '-s', '--format=%B', sha);
        const identities = git(repo, 'show', '-s', '--format=%an <%ae>%n%cn <%ce>', sha);
        const reason = findViolation(message) || identities.split('\n').map((line) => findViolation(`Co-authored-by: ${line}`)).find(Boolean);
        return { sha, subject: redact(message.split(/\r?\n/)[0]), reason };
    });
    const hooksPath = optionalGit(repo, 'config', '--show-origin', '--get', 'core.hooksPath') || '(default .git/hooks)';
    const hookDir = path.resolve(repo, git(repo, 'rev-parse', '--git-path', 'hooks'));
    const hooks = ['pre-commit', 'prepare-commit-msg', 'commit-msg', 'pre-push']
        .filter((name) => fs.existsSync(path.join(hookDir, name)));
    const signing = {
        commit: optionalGit(repo, 'config', '--show-origin', '--get', 'commit.gpgsign') || '(default)',
        push: optionalGit(repo, 'config', '--show-origin', '--get', 'push.gpgsign') || '(default)',
    };
    const checks = options.checks.map((name) => {
        const result = run(process.execPath, [path.join(__dirname, 'check-ledger.cjs'), 'lookup', '--name', name], repo, true);
        return { ok: result.status === 0, text: result.status === 0 ? result.stdout.trim() : `${name}: miss or unavailable` };
    });
    return { root, branch, remote, merge, upstream, head, behind, ahead, defaultName, protectionStatus, refs, commits, hooksPath, hooks, signing, checks };
}

function show(repo, data) {
    console.log(`\n${data.root}\nBranch: ${data.branch}; upstream: ${data.upstream}; ahead ${data.ahead}, behind ${data.behind}`);
    console.log(`Default: ${data.defaultName}; protection: ${data.protectionStatus}`);
    console.log(`Staged:\n${bounded(git(repo, 'diff', '--cached', '--no-ext-diff', '--stat'))}`);
    const unstaged = git(repo, 'diff', '--no-ext-diff', '--name-only');
    const untracked = git(repo, 'ls-files', '--others', '--exclude-standard');
    console.log(`Unstaged/untracked:\n${bounded(`${unstaged}\n${untracked}`)}`);
    console.log(`Author: ${identityName(repo, 'GIT_AUTHOR_IDENT')} (name ${identitySource(repo, 'user.name', 'GIT_AUTHOR_NAME')}, email ${identitySource(repo, 'user.email', 'GIT_AUTHOR_EMAIL')}); committer: ${identityName(repo, 'GIT_COMMITTER_IDENT')} (name ${identitySource(repo, 'user.name', 'GIT_COMMITTER_NAME')}, email ${identitySource(repo, 'user.email', 'GIT_COMMITTER_EMAIL')})`);
    console.log(`Hooks: ${data.hooksPath}; present: ${data.hooks.join(', ') || 'none'}; signing: commit ${data.signing.commit}; push ${data.signing.push}`);
    console.log(`Outgoing:\n${bounded(data.commits.map((item) => `${item.sha.slice(0, 12)} ${item.subject}${item.reason ? ` [${item.reason}]` : ''}`).join('\n'))}`);
    console.log(`Unpublished tags/notes:\n${bounded(data.refs.join('\n'))}`);
    console.log(`Required checks:\n${data.checks.length ? bounded(data.checks.map((item) => item.text).join('\n')) : 'not specified; agent must determine'}`);
    console.log('Agent must review the exact literal commit messages and staged scope.');
}

function push(repo, data) {
    if (data.behind) throw new Error('Upstream is ahead or diverged; refusing push.');
    if (data.merge === `refs/heads/${data.defaultName}`) {
        throw new Error('Default branch publication requires the agent-admin workflow; protection may be protected or unknown.');
    }
    if (data.refs.length) throw new Error('Unpublished tags or notes exist; refusing push.');
    if (data.commits.some((item) => item.reason)) throw new Error('Outgoing AI attribution or branding detected; refusing push.');
    if (data.checks.some((item) => !item.ok)) throw new Error('A specified required check is not reusable.');
    if (git(repo, 'branch', '--show-current') !== data.branch || git(repo, 'rev-parse', 'HEAD') !== data.head
        || git(repo, 'rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{upstream}') !== data.upstream) {
        throw new Error('Branch, HEAD or upstream changed during planning; refusing push.');
    }
    run('git', ['push', '--no-follow-tags', '--recurse-submodules=no', data.remote, `${data.head}:${data.merge}`], repo);
    const remoteTip = git(repo, 'ls-remote', '--heads', data.remote, data.merge).split(/\s+/)[0];
    const head = git(repo, 'rev-parse', 'HEAD');
    if (remoteTip !== data.head || head !== data.head) throw new Error('Push completed but remote tip or HEAD changed.');
    console.log(`Verified ${data.remote}/${data.merge.slice('refs/heads/'.length)} at ${head.slice(0, 12)}.`);
}

function main() {
    const options = parse(process.argv.slice(2));
    let failed = false;
    for (const repo of options.repos) {
        try {
            const root = git(repo, 'rev-parse', '--show-toplevel');
            const data = inspect(root, options);
            show(root, data);
            if (options.mode === 'push') push(root, data);
        } catch (error) {
            failed = true;
            console.error(`${repo}: ${redact(error.message)}`);
        }
    }
    if (failed) process.exitCode = 1;
}

try {
    main();
} catch (error) {
    console.error(`Publish helper: ${redact(error.message)}`);
    process.exitCode = 1;
}
