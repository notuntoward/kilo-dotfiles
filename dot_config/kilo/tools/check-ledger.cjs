#!/usr/bin/env node
'use strict';

const { spawnSync } = require('node:child_process');
const { createHash, randomBytes } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const bash = process.platform === 'win32'
    ? path.join(process.env.ProgramFiles || 'C:\\Program Files', 'Git', 'bin', 'bash.exe')
    : 'bash';
const cache = path.join(os.homedir(), '.cache', 'kilo', 'checks');

function execute(command, args, options = {}) {
    const result = spawnSync(command, args, { encoding: 'utf8', maxBuffer: 128 * 1024 * 1024, ...options });
    if (result.error) throw result.error;
    return result;
}

function checked(command, args, options) {
    const result = execute(command, args, options);
    if (result.status !== 0) throw new Error(`${command} failed (exit ${result.status ?? result.signal}): ${(result.stderr || '').trim()}`);
    return result.stdout;
}

function digest(value) {
    return createHash('sha256').update(value).digest('hex');
}

function parse(args) {
    const mode = args.shift();
    if (!['run', 'lookup'].includes(mode)) throw new Error('Expected run or lookup.');
    const options = { mode, inputs: [], artifacts: [], command: [] };
    while (args.length) {
        const arg = args.shift();
        if (arg === '--') {
            options.command = args;
            break;
        }
        if (!['--name', '--input', '--artifact'].includes(arg) || !args.length) throw new Error(`Invalid argument: ${arg}`);
        const value = args.shift();
        if (arg === '--name') {
            if (options.name) throw new Error('--name may only be specified once.');
            options.name = value;
        } else if (arg === '--input') options.inputs.push(path.resolve(value));
        else options.artifacts.push(path.resolve(value));
    }
    if (!options.name || !/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(options.name)) throw new Error('A valid --name is required.');
    if (mode === 'run' && !options.command.length) throw new Error('run requires a command after --.');
    if (mode === 'lookup' && (options.inputs.length || options.artifacts.length)) {
        throw new Error('lookup accepts --name and an optional command after --.');
    }
    return options;
}

function hashFile(file) {
    const info = fs.lstatSync(file);
    if (info.isSymbolicLink()) return `link:${fs.readlinkSync(file)}`;
    if (!info.isFile()) throw new Error(`Expected a file: ${file}`);
    return `${info.mode}:${digest(fs.readFileSync(file))}`;
}

function gitTree(directory) {
    const root = checked('git', ['-C', directory, 'rev-parse', '--show-toplevel']).trim();
    const files = checked('git', ['-C', root, 'ls-files', '-co', '--exclude-standard', '-z']).split('\0').filter(Boolean);
    const entries = [...new Set(files)].sort().map((name) => {
        const file = path.join(root, name);
        try {
            const info = fs.lstatSync(file);
            if (info.isSymbolicLink()) {
                const target = fs.realpathSync(file);
                if (!fs.statSync(target).isFile()) throw new Error(`Directory symlink is unsupported: ${file}`);
                return [name, hashFile(file), target, hashFile(target)];
            }
            return [name, hashFile(file)];
        } catch (error) {
            if (error.code === 'ENOENT') return [name, 'missing'];
            throw error;
        }
    });
    return { root: fs.realpathSync(root), entries };
}

function linkedPackages(root, seen = new Set()) {
    root = fs.realpathSync(root);
    if (seen.has(root)) return [];
    seen.add(root);
    const modules = path.join(root, 'node_modules');
    if (!fs.existsSync(modules)) return [];
    const links = [];
    function inspect(directory, scoped) {
        for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
            if (entry.name.startsWith('.')) continue;
            const file = path.join(directory, entry.name);
            if (!scoped && entry.isDirectory() && entry.name.startsWith('@')) inspect(file, true);
            else if (entry.isSymbolicLink()) {
                const target = fs.realpathSync(file);
                if (!target.startsWith(`${fs.realpathSync(modules)}${path.sep}`)) {
                    const tree = gitTree(target);
                    links.push({ file, tree, links: linkedPackages(tree.root, seen) });
                }
            }
        }
    }
    inspect(modules, false);
    return links.sort((a, b) => a.file.localeCompare(b.file));
}

function fingerprint(options, root) {
    const environment = Object.entries(process.env).sort(([a], [b]) => a.localeCompare(b));
    const npm = checked(bash, ['-c', 'exec npm --version']).trim();
    const inputs = options.inputs.map((file) => ({
        file, value: fs.statSync(file).isDirectory() ? gitTree(file) : hashFile(fs.realpathSync(file)),
    }));
    return digest(JSON.stringify({
        command: options.command,
        tree: gitTree(root),
        links: linkedPackages(root),
        inputs,
        node: process.version,
        npm,
        environment: digest(JSON.stringify(environment)),
    }));
}

function artifactHashes(files) {
    return files.map((file) => ({ file, target: fs.realpathSync(file), hash: hashFile(fs.realpathSync(file)) }));
}

function main() {
    const options = parse(process.argv.slice(2));
    const root = checked('git', ['rev-parse', '--show-toplevel']).trim();
    const key = digest(`${fs.realpathSync(root)}\0${options.name}`);
    const record = path.join(cache, `${key}.json`);
    const lock = path.join(cache, `${key}.lock`);
    if (options.mode === 'lookup' && !fs.existsSync(record)) {
        console.log(`${options.name}: miss`);
        process.exitCode = 1;
        return;
    }
    fs.mkdirSync(cache, { recursive: true, mode: 0o700 });
    let descriptor;
    try { descriptor = fs.openSync(lock, 'wx', 0o600); }
    catch (error) {
        if (error.code !== 'EEXIST') throw error;
        if (options.mode === 'lookup') {
            console.log(`${options.name}: miss (check in progress or stale lock: ${lock})`);
            process.exitCode = 1;
            return;
        }
        throw new Error(`${options.name}: check in progress or stale lock: ${lock}`);
    }
    try {
        if (options.mode === 'lookup') {
            if (!fs.existsSync(record)) {
                console.log(`${options.name}: miss`);
                process.exitCode = 1;
                return;
            }
            const saved = JSON.parse(fs.readFileSync(record, 'utf8'));
            let same = false;
            try {
                same = (!options.command.length || JSON.stringify(options.command) === JSON.stringify(saved.command))
                    && saved.fingerprint === fingerprint(saved, root)
                    && JSON.stringify(saved.artifacts) === JSON.stringify(artifactHashes(saved.artifacts.map((item) => item.file)));
            } catch (error) {
                console.error(`${options.name}: miss (${error.message})`);
                process.exitCode = 1;
                return;
            }
            console.log(`${options.name}: ${same ? 'reusable' : 'miss'}; command: ${JSON.stringify(saved.command)}`);
            if (!same) process.exitCode = 1;
            return;
        }
        fs.rmSync(record, { force: true });
        const before = fingerprint(options, root);
        const log = path.join(cache, `${key}-${Date.now()}-${randomBytes(4).toString('hex')}.log`);
        const result = execute(bash, ['-c', 'exec "$@"', 'kilo-check', ...options.command]);
        const output = `${result.stdout || ''}${result.stderr || ''}`;
        fs.writeFileSync(log, output, { mode: 0o600, flag: 'wx' });
        if (result.status !== 0) {
            const first = (result.stderr || result.stdout || '').split(/\r?\n/).slice(0, 20)
                .map((line) => line.length > 500 ? `${line.slice(0, 500)}...` : line).join('\n');
            console.error(`${options.name}: failed (exit ${result.status ?? result.signal})\n${first}\nLog: ${log}`);
            process.exitCode = 1;
            return;
        }
        const after = fingerprint(options, root);
        if (before !== after) throw new Error(`Inputs changed during ${options.name}; pass not recorded. Log: ${log}`);
        const saved = {
            name: options.name, command: options.command, inputs: options.inputs,
            fingerprint: after, artifacts: artifactHashes(options.artifacts), log,
        };
        const temporary = `${record}.${process.pid}.${randomBytes(4).toString('hex')}.tmp`;
        fs.writeFileSync(temporary, JSON.stringify(saved), { mode: 0o600, flag: 'wx' });
        try { fs.renameSync(temporary, record); } finally { fs.rmSync(temporary, { force: true }); }
        console.log(`${options.name}: passed. Log: ${log}`);
    } finally {
        fs.closeSync(descriptor);
        fs.rmSync(lock);
    }
}

try {
    main();
} catch (error) {
    console.error(`Check ledger: ${error.message}`);
    process.exitCode = 1;
}
