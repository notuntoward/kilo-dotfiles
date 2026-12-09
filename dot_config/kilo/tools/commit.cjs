#!/usr/bin/env node
'use strict';

const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const bash = process.platform === 'win32'
    ? path.join(process.env.ProgramFiles || 'C:\\Program Files', 'Git', 'bin', 'bash.exe')
    : 'bash';
const hook = path.join(__dirname, '..', 'hooks', 'commit-msg');

function reportFile(content) {
    const reports = path.join(os.tmpdir(), 'kilo-commit-reports');
    fs.mkdirSync(reports, { recursive: true, mode: 0o700 });
    const file = path.join(reports, `${Date.now()}-${process.pid}.log`);
    fs.writeFileSync(file, content, { mode: 0o600, flag: 'wx' });
    return file;
}

function run(command, args, options = {}) {
    const result = spawnSync(command, args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, ...options });
    if (result.error) throw result.error;
    return result;
}

function checked(command, args, options) {
    const result = run(command, args, options);
    if (result.status !== 0) {
        throw new Error(`${command} failed (exit ${result.status ?? result.signal}).\n${result.stderr || result.stdout}`);
    }
    return result.stdout;
}

function parseArgs(args) {
    const parsed = { subject: null, overview: null, bullets: [], commit: false, printMessage: false };
    for (let i = 0; i < args.length; i++) {
        const arg = args[i];
        if (arg === '--help') {
            console.log('Usage: node commit.cjs --subject <text> --overview <text> [--bullet <text> ...] [--print-message | --commit]');
            return null;
        }
        if (arg === '--commit' || arg === '--print-message') {
            const key = arg === '--commit' ? 'commit' : 'printMessage';
            if (parsed[key]) throw new Error(`${arg} may only be specified once.`);
            parsed[key] = true;
            continue;
        }
        if (!['--subject', '--overview', '--bullet'].includes(arg)) throw new Error(`Unknown argument: ${arg}`);
        const value = args[++i];
        if (value === undefined || !value.trim() || /[\r\n\0]/.test(value)) {
            throw new Error(`${arg} requires nonempty text on one physical line.`);
        }
        if (arg === '--bullet') parsed.bullets.push(value);
        else {
            const key = arg.slice(2);
            if (parsed[key] !== null) throw new Error(`${arg} may only be specified once.`);
            parsed[key] = value;
        }
    }
    if (parsed.subject === null || parsed.overview === null) throw new Error('--subject and --overview are required.');
    if (parsed.commit && parsed.printMessage) throw new Error('--print-message cannot be combined with --commit.');
    return parsed;
}

function main() {
    const options = parseArgs(process.argv.slice(2));
    if (!options) return;
    const message = `${options.subject}\n\n${options.overview}\n`
        + (options.bullets.length ? `\n${options.bullets.map((bullet) => `- ${bullet}`).join('\n')}\n` : '');
    const git = (...args) => checked('git', args);
    const root = git('rev-parse', '--show-toplevel').trim();
    if (git('ls-files', '--unmerged', '-z')) throw new Error('Unresolved merge conflicts.');
    if (!git('diff', '--cached', '--name-only', '-z')) {
        const mergeHead = run('git', ['rev-parse', '--quiet', '--verify', 'MERGE_HEAD']);
        if (mergeHead.status === 1) throw new Error('No staged changes to commit.');
        if (mergeHead.status !== 0) {
            throw new Error(`git rev-parse failed (exit ${mergeHead.status ?? mergeHead.signal}).\n${mergeHead.stderr || mergeHead.stdout}`);
        }
    }

    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kilo-commit-'));
    const messageFile = path.join(tempDir, 'message.txt');
    try {
        fs.writeFileSync(messageFile, message, { encoding: 'utf8', mode: 0o600 });
        const env = { ...process.env };
        delete env.KILO_TEST_STAGED_FILES;
        checked(bash, [hook, messageFile], { env });
        if (options.printMessage) {
            process.stdout.write(message);
            return;
        }
        if (!options.commit) {
            console.log(`Preview: ${root} (${git('branch', '--show-current').trim() || 'detached HEAD'})`);
            console.log('Inspect the staged scope, identity and --print-message before --commit.');
            return;
        }
        const result = run('git', ['commit', '--cleanup=verbatim', '-F', messageFile], { env });
        const report = reportFile(`${result.stdout || ''}${result.stderr || ''}`);
        if (result.status !== 0) {
            const error = new Error(`git commit failed (exit ${result.status ?? result.signal}).\n${result.stderr || ''}\n${result.stdout || ''}`);
            error.report = report;
            throw error;
        }
        console.log(`${git('rev-parse', '--short', 'HEAD').trim()} ${options.subject}\nReport: ${report}`);
    } finally {
        fs.rmSync(messageFile, { force: true });
        fs.rmdirSync(tempDir);
    }
}

try {
    main();
} catch (error) {
    const lines = error.message.trim().split(/\r?\n/).slice(0, 20).join('\n');
    let report = error.report;
    if (!report) {
        try { report = reportFile(error.message); }
        catch (reportError) { console.error(`Cannot write failure report: ${reportError.message}`); }
    }
    console.error(`Commit helper failed (exit 1): ${lines}${report ? `\nReport: ${report}` : ''}`);
    process.exitCode = 1;
}
