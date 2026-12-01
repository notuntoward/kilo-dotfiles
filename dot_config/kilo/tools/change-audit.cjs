#!/usr/bin/env node
'use strict';

// Detects unapproved file changes under a directory (for example a vault) between
// the start and end of a session, to catch stray text insertion or edits.

const { createHash } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const defaultExcludes = ['.git', 'node_modules'];
const usage = [
    'Usage:',
    '  change-audit.cjs snapshot --root DIR [--out FILE] [--exclude NAME]...',
    '  change-audit.cjs diff --snapshot FILE [--allow PATH]... [--exclude NAME]...',
    'PATH is relative to the root; a trailing / allows a whole folder.',
].join('\n');

function parse(args) {
    const mode = args.shift();
    if (!['snapshot', 'diff'].includes(mode)) throw new Error(usage);
    const options = { mode, allow: [], exclude: [...defaultExcludes] };
    while (args.length) {
        const arg = args.shift();
        const value = args.shift();
        if (value === undefined) throw new Error(`Missing value for ${arg}.\n${usage}`);
        if (arg === '--root') options.root = path.resolve(value);
        else if (arg === '--out') options.out = path.resolve(value);
        else if (arg === '--snapshot') options.snapshot = path.resolve(value);
        else if (arg === '--allow') options.allow.push(value.replace(/\\/g, '/').replace(/^\.\//, ''));
        else if (arg === '--exclude') options.exclude.push(value);
        else throw new Error(`Unknown argument ${arg}.\n${usage}`);
    }
    if (mode === 'snapshot' && !options.root) throw new Error(`snapshot requires --root.\n${usage}`);
    if (mode === 'diff' && !options.snapshot) throw new Error(`diff requires --snapshot.\n${usage}`);
    return options;
}

function hash(file) {
    return createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

function scan(root, exclude) {
    const files = {};
    const walk = (dir) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            if (exclude.includes(entry.name)) continue;
            const full = path.join(dir, entry.name);
            if (entry.isDirectory()) walk(full);
            else if (entry.isFile()) {
                const stat = fs.statSync(full);
                files[path.relative(root, full).split(path.sep).join('/')] = { size: stat.size, mtimeMs: stat.mtimeMs, sha256: hash(full) };
            }
        }
    };
    walk(root);
    return files;
}

function allowed(file, allow) {
    return allow.some((entry) => entry.endsWith('/') ? file.startsWith(entry) : file === entry);
}

function snapshot(options) {
    if (!fs.statSync(options.root).isDirectory()) throw new Error(`${options.root} is not a directory.`);
    const out = options.out || path.join(os.homedir(), '.cache', 'kilo', 'change-audit', `${Date.now()}.json`);
    const files = scan(options.root, options.exclude);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, JSON.stringify({ root: options.root, created: new Date().toISOString(), exclude: options.exclude, files }));
    console.log(`Snapshot of ${Object.keys(files).length} files under ${options.root}: ${out}`);
    return 0;
}

function diff(options) {
    const before = JSON.parse(fs.readFileSync(options.snapshot, 'utf8'));
    const exclude = [...new Set([...before.exclude, ...options.exclude])];
    const after = scan(before.root, exclude);
    const changes = [];
    for (const [file, entry] of Object.entries(after)) {
        const old = before.files[file];
        if (!old) changes.push(['added', file]);
        else if (old.sha256 !== entry.sha256) changes.push(['modified', file]);
    }
    for (const file of Object.keys(before.files)) {
        if (!after[file] && !exclude.some((name) => file.split('/').includes(name))) changes.push(['removed', file]);
    }
    changes.sort((a, b) => a[1].localeCompare(b[1]));
    const unapproved = changes.filter(([, file]) => !allowed(file, options.allow));
    for (const [kind, file] of changes) console.log(`${allowed(file, options.allow) ? 'approved' : 'UNAPPROVED'} ${kind} ${file}`);
    console.log(`${changes.length} changed, ${unapproved.length} unapproved under ${before.root} since ${before.created}.`);
    return unapproved.length ? 1 : 0;
}

try {
    const options = parse(process.argv.slice(2));
    process.exitCode = options.mode === 'snapshot' ? snapshot(options) : diff(options);
} catch (error) {
    console.error(error.message);
    process.exitCode = 2;
}
