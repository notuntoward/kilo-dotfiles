#!/usr/bin/env node
'use strict';

const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const sources = [
    {
        label: 'Upstream skill',
        metadata: 'upstream-commit',
        repo: 'obsidianmd/obsidian-skills',
        file: 'plugins/obsidian/skills/obsidian-cli/SKILL.md',
    },
    {
        label: 'Official CLI help',
        metadata: 'upstream-help-commit',
        repo: 'obsidianmd/obsidian-help',
        file: 'en/Extending Obsidian/Obsidian CLI.md',
    },
];

function readBlob(repo, file, ref) {
    const encodedPath = file.split('/').map(encodeURIComponent).join('/');
    const endpoint = `repos/${repo}/contents/${encodedPath}${ref ? `?ref=${ref}` : ''}`;
    const result = spawnSync('gh', ['api', endpoint], { encoding: 'utf8' });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error(`gh api failed for ${repo}: ${(result.stderr || '').trim()}`);
    const response = JSON.parse(result.stdout);
    if (!response || !/^[0-9a-f]{40}$/.test(response.sha) || response.type !== 'file') {
        throw new Error(`Invalid file response from ${repo} for ${file}`);
    }
    return response.sha;
}

function check(skill, getBlob = readBlob) {
    const frontmatter = skill.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
    if (!frontmatter) throw new Error('Skill frontmatter is missing.');
    return sources.map((source) => {
        const matches = [...frontmatter[1].matchAll(new RegExp(`^  ${source.metadata}: ([0-9a-f]{40})\\r?$`, 'gm'))];
        if (matches.length !== 1) throw new Error(`Expected one valid ${source.metadata} in skill metadata.`);
        const baseline = matches[0][1];
        const previous = getBlob(source.repo, source.file, baseline);
        const current = getBlob(source.repo, source.file);
        return { ...source, baseline, previous, current, changed: previous !== current };
    });
}

function main(args) {
    if (args.length > 1) throw new Error('Usage: node check-obsidian-cli.cjs [path-to-SKILL.md]');
    const skillPath = args[0] || path.join(os.homedir(), '.agents', 'skills', 'obsidian-cli', 'SKILL.md');
    const results = check(fs.readFileSync(skillPath, 'utf8'));
    for (const result of results) {
        console.log(`${result.label}: ${result.changed ? 'CHANGED - review needed' : 'unchanged'}`);
        console.log(`  Baseline commit: ${result.baseline}`);
        console.log(`  File history: https://github.com/${result.repo}/commits/HEAD/${result.file.split('/').map(encodeURIComponent).join('/')}`);
    }
    if (results.some((result) => result.changed)) {
        console.log('Review upstream changes and retain local adaptations; see the dotfiles README.');
    }
}

if (require.main === module) {
    try {
        main(process.argv.slice(2));
    } catch (error) {
        console.error(`Obsidian CLI update check failed: ${error.message}`);
        process.exitCode = 1;
    }
}

module.exports = { check, main, readBlob };
