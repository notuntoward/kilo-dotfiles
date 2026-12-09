# Global agent rules and helpers

This repository is the source of truth for global agent rules and shared Kilo
helper scripts. chezmoi installs the canonical rules at
`~/.config/kilo/AGENTS.md` and renders copies for Delta at
`~/.config/delta/AGENTS.md`, Antigravity (Gemini) at
`~/.gemini/config/AGENTS.md`, Copilot at
`~/.copilot/copilot-instructions.md`, and OpenCode at
`~/.config/opencode/AGENTS.md`. See [the copy map](#how-the-agent-rule-copies-are-connected) for details.

- To change a global rule, see [Change a global agent rule](#change-a-global-agent-rule).
- To pull a change made on another machine, see [Pull changes from another machine](#pull-changes-from-another-machine).
- To add another AI harness, see [Adding another AI harness](#adding-another-ai-harness).
- To reproduce Kilo's shell and permission setup, see [Kilo shell and permissions](#kilo-shell-and-permissions).
- To set up a new computer, see [Set up a new computer](#set-up-a-new-computer).
- To diagnose a missing or stale rule, see [Troubleshooting](#troubleshooting).

For a persistent change, edit the canonical source file in this repository, run
`chezmoi apply`, then commit and push. Do not directly edit installed Kilo,
Delta, Gemini, Copilot, or OpenCode copies unless you intend a temporary local change.

---
## Where Kilo reads rules

Kilo merges rules from several layers, from lower to higher precedence.

| Order | Layer | Path | Scope | Managed here? |
|---|---|---|---|---|
| 1 | Global rules | `~/.config/kilo/AGENTS.md` | Every Kilo session | Yes |
| 2 | Project rules | `<repo>/AGENTS.md` | That repository | No |
| 3 | Subdirectory rules | `<repo>/src/AGENTS.md` | That subdirectory and descendants | No |
| 4 | `kilo.json` instructions | Paths named in configuration | As configured | Optional |

A later, more specific layer can supplement or override an earlier layer. Use
the global file for durable cross-repository practices; use a project-level
`AGENTS.md` for repository-specific commands, conventions, or known hazards.

## Delta Personal AGENTS.md

Delta loads the first non-empty file at `~/.config/delta/AGENT.md` or
`~/.config/delta/AGENTS.md` as its Personal AGENTS.md. This repository manages
the second path from `dot_config/delta/AGENTS.md.tmpl`, which includes the
canonical `dot_config/kilo/AGENTS.md`; edit the canonical source, then run
`chezmoi apply` to refresh all copies.

Personal rules do not select or share a thread's checkout. Independent Delta
threads can use isolated worktrees even when they attach the same project. If
you want a thread to edit an existing local checkout, select **Existing Local
Checkout** in Project Settings when setting up the thread, or continue in the
thread already using that checkout. See [Delta thread workspaces and checkout identity](#delta-personal-agentsmd).

### What the global rules cover

The global `AGENTS.md` contains reusable rules, including:

- Commit-message formatting.
- Preserving the user's Git identity and excluding AI attribution from commits and pull requests.
- Avoiding duplicate code and unnecessary churn.
- A single Debugging section: resolving uncertainty with decisive tests rather
  than repeated speculation, Obsidian console snippets, targeted log markers,
  a crash-safe flight recorder for intermittent failures, and an out-of-process
  watchdog with debugger stack capture for freezes.
- Shell selection and command-line safety across AI hosts, and Git line-ending handling.
- Verifying runtime-loaded build artifacts in the repository root, without searching for a runtime vault.
- Delta thread/worktree identity and Obsidian plugin worktree workflows.
- Obsidian pop-out window rules: no bare main-window globals, per-window listeners and timers, and no focus stealing on blur.
- Conditional Node/npm and Python repository rules.

Technology-specific rules are conditional: they apply only after Kilo verifies
that the current repository uses the relevant technology or workflow.

---

## Files in this repository

```text
.
├── .chezmoiignore              # Keeps repository-only files out of installed paths
├── .gitattributes              # Defines repository line-ending policy
├── .gitignore                  # Keeps OS and editor junk out of Git
├── README.md                   # This documentation
├── docs/
│   └── kilo-config.md          # Kilo shell and permission setup for a new machine
├── dot_config/
│   ├── delta/
│   │   └── AGENTS.md.tmpl      # Delta Personal AGENTS.md (includes the Kilo source)
│   ├── opencode/
│   │   └── AGENTS.md.tmpl      # OpenCode global rules (includes the Kilo source)
│   └── kilo/
│       ├── AGENTS.md           # Global Kilo rules (source of truth)
│       ├── hooks/
│       │   ├── commit-msg      # Git hook entry point
│       │   └── commit-msg.ps1  # PowerShell hook implementation
│       └── tools/
│           └── obsidian-relink.mjs  # Cross-platform Obsidian plugin relinking helper
├── dot_copilot/
│   ├── copilot-instructions.md.tmpl  # Copilot personal rules (includes the Kilo source)
│   └── extensions/
│       └── direct-git-bash-user/
│           └── extension.mjs # Copilot-only structured POSIX shell tool
└── dot_gemini/
    └── config/
        └── AGENTS.md.tmpl      # Antigravity IDE global rules (includes dot_config/kilo/AGENTS.md)
```

chezmoi maps `dot_config/` in the source repository to `~/.config/` in the
installed state. For example:

```text
Source repository:  dot_config/kilo/AGENTS.md
Installed location: ~/.config/kilo/AGENTS.md
```

`chezmoi apply` writes the source state to the installed location. It does not
make a symlink: the installed file is a normal file that chezmoi manages.

### Why use chezmoi?

Kilo can read `~/.config/kilo/AGENTS.md` directly, but a manually maintained
file exists only on one machine. chezmoi provides a Git-tracked source of truth,
synchronization across machines, and a repeatable setup process for a new
computer.

---

## How the agent rule copies are connected

One tracked rules file feeds five installed files, so the rules are written
once:

```text
Source repository (~/.local/share/chezmoi/)      Installed file                    Read by
dot_config/kilo/AGENTS.md                  -->   ~/.config/kilo/AGENTS.md          Kilo
dot_config/delta/AGENTS.md.tmpl            -->   ~/.config/delta/AGENTS.md        Delta
  (one line: {{ include "dot_config/kilo/AGENTS.md" }})
dot_gemini/config/AGENTS.md.tmpl           -->   ~/.gemini/config/AGENTS.md        Antigravity (Gemini)
  (one line: {{ include "dot_config/kilo/AGENTS.md" }})
dot_copilot/copilot-instructions.md.tmpl   -->   ~/.copilot/copilot-instructions.md  Copilot CLI and VS Code Copilot sessions
  (one line: {{ include "dot_config/kilo/AGENTS.md" }})
dot_config/opencode/AGENTS.md.tmpl         -->   ~/.config/opencode/AGENTS.md     OpenCode CLI and desktop
  (one line: {{ include "dot_config/kilo/AGENTS.md" }})
```

- The Delta, Gemini, Copilot, and OpenCode files are templates. Each includes the Kilo source, so
  chezmoi renders the same rules into the tool-specific Personal AGENTS.md path.
- The installed files are rendered copies, not symlinks or live references.
  Editing the Kilo source does not update them until `chezmoi apply` runs.
- Always apply the whole repository. `chezmoi apply` with no path updates all
  five rule files (and the other managed files) in one step. Applying only the
  Kilo path leaves the other copies stale.

### Copilot shell extension (Copilot only)

`dot_copilot/extensions/direct-git-bash-user/extension.mjs` is installed as
`~/.copilot/extensions/direct-git-bash-user/extension.mjs`. The Copilot SDK
discovers it and registers the `direct_git_bash` tool only for Copilot sessions.
Kilo Code, OpenCode, Delta, Gemini, and other consumers of the canonical rules do
not load this Copilot extension and cannot call its tool schema. They continue to
use their own native shell, file, and process tools. The global `AGENTS.md` stays
tool-neutral; it requires a direct POSIX-capable shell tool without naming or
depending on a Copilot-specific API.

The extension is multiplatform. On macOS and Linux it uses Bash discovered from
the native environment and PATH. On Windows it prefers Git for Windows in
standard installation roots, then discovers an adequate Git, MSYS, Cygwin, or
other compatible Bash from the `git` executable location, environment roots
and PATH; it explicitly avoids the Windows WSL `bash.exe`
launcher. It prepends the discovered distribution utility directories only
when they exist. Set `COPILOT_POSIX_BASH` to an absolute Bash path to override
discovery on any platform.

Its `argv` mode executes a native program directly without a shell, so a Bash
installation is not required for commands that are already on PATH. Its `script`
and legacy `command` modes require the discovered Bash. If no adequate shell is
available, Copilot can still use `argv`; shell-dependent work stops with an
explicit diagnostic instead of falling back to PowerShell.

| Harness | Rule source | Shell execution | Needs this Copilot extension? |
|---|---|---|---|
| Copilot CLI / VS Code Copilot | Rendered `copilot-instructions.md` | `direct_git_bash`, plus native Copilot tools | Yes, for this implementation |
| Kilo Code | `~/.config/kilo/AGENTS.md` | Kilo-native configured shell | No |
| OpenCode | `~/.config/opencode/AGENTS.md` | OpenCode-native shell tools/configuration | No |
| Delta / Gemini | Their rendered rule copies | Harness-native tools | No |

Other consumers of the dotfile repository should port or configure only the
capabilities their host supports; installing this extension under `.copilot` is
not a cross-harness plugin mechanism.

The configured Kilo Git Bash path was checked on Windows. The Copilot extension
change still needs a fresh Copilot session check of its resolved shell and
nonempty `BASH_VERSION`; Delta, Gemini and OpenCode have not been verified here.
Do not register a duplicate shared shell tool when a harness has a qualifying
native direct-shell configuration.

### VS Code publication skills

[VS Code documents personal skills](https://code.visualstudio.com/docs/agent-customization/agent-skills)
but does not guarantee that a personal skill with the same name overrides a
plugin skill; duplicate names can both appear. No stable file-based override for
the bundled `/commit` and `/sync` skills has been verified, so chezmoi does not
modify plugin files or pretend to replace them.

As a one-time manual option, use **Chat: Open Customizations** to copy or create
a user skill and select that specific skill in a fresh session. Have it defer to
the global rules and publication helper, rather than duplicating commit format.
Verify which skill actually runs. VS Code's
[Settings Sync](https://code.visualstudio.com/docs/configure/settings-sync)
documents syncing user prompt files and Local agent instructions under
**Prompts and Instructions**, not plugin-skill overrides. Prompt files run in
Local chat, not the Copilot harness; do not treat Settings Sync as proof that a
Copilot skill override is installed or active.

### Update all agent rule copies with one command

After editing `dot_config/kilo/AGENTS.md` in the source repository:

```sh
chezmoi apply
```

To fetch changes pushed to GitHub (from another machine or a PR) and update
every managed file:

```sh
chezmoi update
```

To check that nothing is pending, run `chezmoi status`; it prints nothing when
the installed files match the source. Start a new Kilo, Delta, Gemini, Copilot, or OpenCode session
to load updated rules; an existing session keeps the instructions it already
loaded.

### Shared skills (independent of Copilot)

Shared skill sources live under `dot_agents/skills/` and chezmoi installs them
under `~/.agents/skills/`. These are ordinary Markdown files, outside any
Copilot-specific directory; removing Copilot does not remove this managed setup.
Agents without native support for this skill location can read the files
directly when directed by a project's `AGENTS.md`.

| Skill | Source | Installed location |
|---|---|---|
| Safe Perplexity userscript debugging | [SKILL.md](dot_agents/skills/perplexity-debugging/SKILL.md) | `~/.agents/skills/perplexity-debugging/SKILL.md` |
| Obsidian CLI | [SKILL.md](dot_agents/skills/obsidian-cli/SKILL.md) | `~/.agents/skills/obsidian-cli/SKILL.md` |

The Obsidian CLI skill is adapted from [obsidianmd/obsidian-skills](https://github.com/obsidianmd/obsidian-skills) at the commit recorded in its frontmatter. Its [MIT license](dot_agents/skills/obsidian-cli/LICENSE) is included. When updating it, review upstream changes and retain the Windows Git Bash and local safety adaptations.

#### Checking for Obsidian CLI updates

Run this manual check from the chezmoi source directory (requires Node.js,
GitHub CLI authentication, and network access):

```sh
node dot_config/kilo/tools/check-obsidian-cli.cjs dot_agents/skills/obsidian-cli/SKILL.md
```

It compares the upstream skill and the English [official CLI help](https://help.obsidian.md/cli)
against the commits recorded in the skill's frontmatter. It compares each file's
content, so unrelated upstream commits do not trigger a review. A change is a
review prompt, not proof the local skill is incorrect; the check does not edit
files or run on a schedule. Errors fail the command rather than reporting no changes.

For each changed source, use the printed history and recorded baseline to review
the changes. Update the skill as appropriate, preserving the local Windows and
safety adaptations, then advance only the corresponding frontmatter commit to
the reviewed upstream commit. Rerun the check. Install the updated skill and
helper with `chezmoi apply`, and verify `chezmoi diff` is empty. The installed
helper can also check the installed skill: `node ~/.config/kilo/tools/check-obsidian-cli.cjs`.

Edit the source, run `chezmoi apply`, and verify `chezmoi diff` is empty.
The Perplexity skill uses the harness in the `obsidian-perplexity-saver` checkout;
it is not a standalone copy of that harness. Its project-level `AGENTS.md`
provides the escalation trigger and shared-skill path.

### Adding another AI harness

The canonical rule text is `dot_config/kilo/AGENTS.md`. Each harness needs only a
small chezmoi template that includes it. To add one:

1. Find the personal-instructions path the harness reads at startup.
2. Create a template at the matching source path, for example
   `dot_<harness>/<path>.tmpl` or `dot_config/<harness>/<path>.tmpl`.
3. Make the template one line:
   `{{ include "dot_config/kilo/AGENTS.md" }}`
4. Run `chezmoi apply` and confirm the rendered file contains a distinctive
   phrase from the canonical source.
5. Start a new session in that harness and ask it to show the rules it loaded.

Add the new path to the copy map above and to the "Rule: Updating these global
rules" section in `dot_config/kilo/AGENTS.md`, so future sessions know it
exists. A harness that cannot read a personal instructions file is out of scope;
do not copy the rules into project repositories to work around it.

---
## Day-to-day use

There are two locations to keep distinct:

- **Source repository:** Usually `~/.local/share/chezmoi/`; a normal Git
  checkout of `https://github.com/notuntoward/kilo-dotfiles.git`. This is the
  authoritative version you edit and commit.
- **Installed copies:** `~/.config/kilo/AGENTS.md`, `~/.config/delta/AGENTS.md`,
  `~/.gemini/config/AGENTS.md`, `~/.copilot/copilot-instructions.md`, and
  `~/.config/opencode/AGENTS.md`.
  Copilot and OpenCode discover their personal instructions automatically. Kilo and
  Delta read their copy when a new session or thread starts; Gemini reads its rendered copy.

The normal pattern is:

1. Edit the source repository in VS Code or Emacs.
2. Save the edit.
3. Run `chezmoi apply` in a terminal.
4. Start a new session in the agent you use.
5. Commit and push the source-repository change.

## Change a global agent rule

Use this procedure to add, remove, or revise a global rule in `AGENTS.md`.

### Open the source repository

Open the **source repository** in your preferred editor. Do not open the
installed `~/.config/kilo/AGENTS.md` file for a persistent change.

### VS Code

From PowerShell, Command Prompt, macOS Terminal, Linux Terminal, or VS Code's
integrated terminal:

```sh
chezmoi cd
code .
```

`chezmoi cd` starts a shell at the source repository root. `code .` opens that
directory as a VS Code workspace.

You can then use VS Code's **Terminal > New Terminal**. The integrated terminal
should start in the repository root. If it does not, run:

```sh
chezmoi cd
```

### Emacs

Open the chezmoi source repository directory in Emacs, then edit:

```text
dot_config/kilo/AGENTS.md
```

Run the commands below with `M-x eshell`, `M-x shell`, an Emacs terminal
package, or your normal external terminal. The terminal must be at the source
repository root; run `chezmoi cd` if needed.

### Edit and save

Edit and save this tracked source file:

```text
dot_config/kilo/AGENTS.md
```

Do not directly edit this installed file:

```text
~/.config/kilo/AGENTS.md
```

On Windows, the installed path is normally:

```text
C:\Users\<your-user-name>\.config\kilo\AGENTS.md
```

A direct edit to the installed copy may affect a currently running Kilo session,
but the next `chezmoi apply` can overwrite it. The source file is the durable
version that belongs in Git.

### Review and apply

After saving your edit, run these commands in the source repository's terminal:

```sh
git diff -- dot_config/kilo/AGENTS.md
chezmoi apply
chezmoi diff
```

What they do:

- `git diff -- dot_config/kilo/AGENTS.md` shows the source change you made.
- `chezmoi apply` updates the installed Kilo file and renders the Delta,
  Gemini, Copilot, and OpenCode copies from the canonical source.
- `chezmoi diff` should produce no output when all installed copies match the
  source state.

### Start a new agent session

Kilo and Delta load their global rules when a session or thread starts. After
running `chezmoi apply`, start a new Kilo session or Delta thread; an existing
session continues using the rules it already loaded. Start a new Gemini
conversation to load its rendered copy.

Start a new Copilot CLI or VS Code Copilot session to load its personal
instructions. In Copilot CLI, run `/instructions` and confirm
`~/.copilot/copilot-instructions.md` is listed and enabled.
If `COPILOT_HOME` is set to another directory, ensure that directory receives
the generated file instead; this template targets the default home.
See [Copilot instruction discovery](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-custom-instructions)
and [VS Code custom instructions](https://code.visualstudio.com/docs/copilot/customization/custom-instructions).

Start a new OpenCode CLI or desktop session and verify its global instructions.
See [OpenCode instructions](https://opencode.ai/docs/instructions/).

These local copies do not configure GitHub-hosted agents or AI products that
do not read these locations. On other machines, run `chezmoi update` to pull
the updated repository and apply its managed copies, then start new sessions.

### Commit and push

Still in the source repository:

```sh
git add dot_config/kilo/AGENTS.md dot_config/delta/AGENTS.md.tmpl README.md
git commit -m "Update global agent rules"
git push
```

If the change requires a commit-message body, follow the formatting rules
enforced by the installed commit-msg hook.

### Change README.md only

For a README-only edit, use the same editor workflow but do not run
`chezmoi apply`, because the README is not installed as a dotfile.

```sh
git diff -- README.md
git add README.md
git commit -m "Clarify Kilo rules documentation"
git push
```

### Recover an accidental installed-file edit

If you accidentally edited `~/.config/kilo/AGENTS.md` directly and want to
preserve that work, import it into the source repository before applying:

```sh
chezmoi re-add ~/.config/kilo/AGENTS.md
chezmoi cd
git diff -- dot_config/kilo/AGENTS.md
```

On PowerShell:

```powershell
chezmoi re-add "$env:USERPROFILE\.config\kilo\AGENTS.md"
chezmoi cd
git diff -- dot_config/kilo/AGENTS.md
```

Review the resulting source change carefully. Then follow the normal
**Review and apply**, **Start a new Kilo session**, and **Commit and push**
steps above.

If the direct installed-file edit was unwanted, discard it by running:

```sh
chezmoi apply
```

### Resolve a push conflict

If `git push` fails because another machine pushed first:

```sh
git pull --rebase
```

If Git reports a conflict in `dot_config/kilo/AGENTS.md`:

1. Open that file in VS Code or Emacs.
2. Resolve the conflict markers.
3. Save the file.
4. Continue the rebase and push:

```sh
git add dot_config/kilo/AGENTS.md
git rebase --continue
git push
```

If you resolve a conflict that changes the installed rule file, run
`chezmoi apply` again before starting a new Kilo session.

---

## Pull changes from another machine

To fetch, install, and apply changes already pushed to GitHub:

```sh
chezmoi update
```

`chezmoi update` updates the source repository and applies the resulting source
state to the installed locations.

To inspect the change before installing it:

```sh
chezmoi cd
git pull --rebase
exit
chezmoi diff
chezmoi apply
```

Start a new Kilo session after applying the update.

---

## Add a managed Kilo file

Use this when you want chezmoi to manage another Kilo configuration file, such
as `kilo.jsonc`.

First create or edit the installed file, then add it to chezmoi:

```sh
chezmoi add ~/.config/kilo/kilo.jsonc
```

chezmoi copies it into the source repository, typically as:

```text
dot_config/kilo/kilo.jsonc
```

Then commit and push it:

```sh
chezmoi cd
git add dot_config/kilo/kilo.jsonc
git commit -m "Track Kilo configuration"
git push
```

After that, `chezmoi apply` installs the file on every machine that uses this
repository.

Do not add a file to the managed set unless you want it synchronized across
machines. Unmanaged files can coexist in `~/.config/kilo/`.

---

## Kilo shell and permissions

This section configures Kilo itself; it does not configure the Copilot extension
or an OpenCode tool. On macOS and Linux, use the native POSIX shell available in
the host environment. The explicit Windows Git Bash path below is Windows-only
and must not be copied to those platforms.

Kilo's `~/.config/kilo/kilo.jsonc` is deliberately unmanaged because it contains
machine-specific `external_directory` paths. The reproducible setup is recorded
in [`docs/kilo-config.md`](docs/kilo-config.md). In short:

- Top-level `shell` is `C:\\Program Files\\Git\\bin\\bash.exe`, so Kilo's bash
  tool runs Git Bash directly and no PowerShell launcher appears.
- PowerShell cmdlets, `powershell *`, `pwsh *`, and broad auto-approve entries
  such as `? *` and `find *` are removed.
- Explicit `deny` rules block PowerShell if it is attempted anyway.

On a new machine, merge the snippet in `docs/kilo-config.md` into
`kilo.jsonc`, start a new session, and run
`printf 'shell=%s\n' "$BASH_VERSION"`. It must print a bash version.

---

## Shared scripts and hooks

This repository distributes helper scripts under `dot_config/kilo/`. They are
installed into `~/.config/kilo/` by `chezmoi apply`.

| File | Purpose | Platform |
|---|---|---|
| `hooks/commit-msg` | Rejects AI attribution before checking commit-message structure | Git Bash/POSIX Bash and Node.js |
| `hooks/commit-msg.ps1` | PowerShell entry point for the same attribution and formatting checks | Windows; PowerShell Core on macOS/Linux, plus Node.js |
| `hooks/ai-attribution.cjs` | Shared attribution policy for local hooks and GitHub PR checks | Node.js |
| `hooks/pre-push` | Checks introduced commit messages, then preserves the Git LFS hook | POSIX shell, Node.js and Git LFS |
| `tools/commit.cjs` | Previews and commits staged changes with a validated structured message | Node.js and Bash |
| `tools/check-ledger.cjs` | Runs checks and conservatively fingerprints reusable local results | Node.js, Git, npm and Bash |
| `tools/publish.cjs` | Plans and guards upstream topic-branch pushes | Node.js, Git and GitHub CLI for GitHub protection status |
| `tools/obsidian-relink.mjs` | Repoints an Obsidian vault plugin path to a selected checkout | Node.js on Windows, macOS, and Linux |
| `tools/change-audit.cjs` | Snapshots a directory and reports unapproved file changes, to catch stray text entry | Node.js on Windows, macOS, and Linux |

To add a shared helper, add it under `dot_config/kilo/tools/`, test it, then
commit and push it. Do not place one-off copies in `~/.local/bin/`,
`C:\scripts\`, or another unmanaged location if the tool is intended to be
available consistently on multiple machines.

### Commit staged changes

The commit helper accepts single-line message components and checks the message
with the shared commit-message hook. It does not stage files. A resolved merge
may be committed even when its resulting tree matches the current branch; an
ordinary empty commit and unresolved conflicts are rejected. First inspect the
staged diff, author and committer separately, then print the exact message:

```sh
node ~/.config/kilo/tools/commit.cjs --subject "Improve folder navigation" --overview "Make the folder action easier to find." --print-message
```

Add a separate `--bullet "..."` for each material change; at least two are
required when multiple files are staged. After reviewing the message, repeat
the same command with `--commit` in place of `--print-message`. The helper
validates again and uses `git commit -F`; normal Git hooks remain enabled. It
prints the commit hash, subject and a local report path, or a concise failure.
Review the staged diff again if it changes between preview and commit.

Run its integration tests from this checkout:

```sh
node --test tests/commit.test.cjs
```

### Reuse checks and plan a push

The ledger stores machine-local logs and records under `~/.cache/kilo/checks`;
logs can contain check output. It never writes the Git index. Run only
deterministic checks whose inputs are known, and compare the command on lookup:

```sh
node ~/.config/kilo/tools/check-ledger.cjs run --name unit -- npm test
node ~/.config/kilo/tools/check-ledger.cjs lookup --name unit -- npm test
node ~/.config/kilo/tools/check-ledger.cjs run --name build --artifact main.js -- npm run build
node ~/.config/kilo/tools/publish.cjs plan --repo /path/to/repo --check unit
node ~/.config/kilo/tools/publish.cjs push --repo /path/to/repo --check unit
```

The fingerprint covers the exact command, tracked and non-ignored untracked
working-tree files, Node/npm, environment, and linked Git package sources under
`node_modules`. `--input` adds a file or Git checkout; `--artifact` adds a
generated file whose path and content are checked on lookup. Inputs must match
before and after the check. A failed rerun removes the old record. The ledger
does not fingerprint Git history/index state, arbitrary network services, time,
external tools or installed dependency contents: do not reuse a result when
such uncaptured inputs can affect it. Directory symlinks tracked by Git are
unsupported and cause an explicit failure.

`plan` fetches the upstream and shows bounded status, identity origins, hooks,
signing, outgoing commits, attribution flags and explicitly named check status.
The agent still determines required checks and reviews actual messages and
scope. `push` refuses default branches, behind/diverged histories, flagged
commits, missing specified checks and unpublished local tags or notes. It
pushes only the current upstream branch and verifies the remote tip. Multiple
`--repo` arguments are independent: failures produce a nonzero exit while
other repositories are still attempted. Protected-default administration stays
with the agent.

Run the helper fixtures from Git Bash:

```sh
node --test tests/check-ledger.test.cjs tests/publish.test.cjs
```

### Relink an Obsidian plugin

The helper takes the vault path explicitly and never searches for a vault:

```sh
node ~/.config/kilo/tools/obsidian-relink.mjs --vault /path/to/vault
node ~/.config/kilo/tools/obsidian-relink.mjs --vault /path/to/vault --source /path/to/plugin
```

It reuses an existing link name, otherwise uses the manifest id. Pass `--name` to
choose the folder. On Windows it creates a junction; elsewhere a directory
symlink. It refuses to delete a real plugin directory.

### Audit a directory for unapproved changes

Before live UI automation that could touch user data, snapshot the directory;
afterwards, list changes not explicitly approved. Snapshots default to
`~/.cache/kilo/change-audit/`; `.git` and `node_modules` are skipped:

```sh
node ~/.config/kilo/tools/change-audit.cjs snapshot --root /path/to/vault --out /path/to/snap.json
node ~/.config/kilo/tools/change-audit.cjs diff --snapshot /path/to/snap.json --allow Scratch/test.html --allow Drafts/
```

`diff` compares SHA-256 content, reports added, modified and removed files,
and exits 1 when any change is unapproved (2 on usage errors). Run its tests:

```sh
node --test tests/change-audit.test.cjs
```

## Enable the Git commit-msg hook

The hook is installed at `~/.config/kilo/hooks/`, but Git must be told to use
that directory. Run this once per machine after `chezmoi apply`.

### Windows PowerShell

```powershell
git config --global core.hooksPath "$env:USERPROFILE\.config\kilo\hooks"
```

### macOS or Linux

```sh
git config --global core.hooksPath "$HOME/.config/kilo/hooks"
```

After this, Git invokes the commit-msg hook for commits in every repository on
the machine.

### Attribution enforcement

The shared policy rejects AI co-author/sign-off trailers and generation or
promotional credits. Legitimate human co-authors and technical mentions such as
"Fix Copilot integration" remain allowed. Merge and revert messages are checked
before their formatting exceptions. Matching is case-insensitive, normalizes
Unicode width variants, and removes common invisible separators; it is a
maintained denylist, not a detector of whether code was AI-assisted.

The push guard checks every introduced commit, not just the tip. It handles
deletions, force updates and new branches/tags. Existing history already on the
destination is not retroactively rejected. If destination history is missing
locally, fetch its branches and tags before retrying. Node.js or policy errors
block the operation rather than silently permitting it.

Run the local regressions from this checkout:

```sh
node --test tests/ai-attribution.test.cjs
```

`.github/workflows/no-ai-attribution.yml` is the reusable GitHub implementation.
Each protected repository has a small `no-ai-attribution-pr.yml` caller pinned
to an immutable commit in this repository. It handles PR creation, title/body
edits, reopening, new commits and ready-for-review events. Only the trusted
policy is checked out: no PR code is executed. Read-only content/PR access and
commit-status write permission are sufficient, including for fork PRs.

The required context is **No AI attribution**, published on the actual PR head
SHA (a `pull_request_target` job itself runs against the base ref). Every PR
commit is checked; incomplete GitHub pagination fails closed. A separate active
default-branch ruleset requires that status from GitHub Actions, with no bypass
actors, without replacing existing review/build protections.

To deploy or update the pinned caller and additive ruleset for owned GitHub
repositories discovered under a local checkout directory:

```sh
node scripts/deploy-attribution.cjs <repos-root> <policy-commit-sha> <report-json>
```

This command creates policy-only commits on the remote default branches with
the configured Git author identity. It leaves local branches and dirty files
untouched. Run only with explicit authorization. Archived repositories are
reported as skipped; inaccessible repositories or unsupported GitHub plan
protections are reported as failures, not silently treated as protected.
Commit and push the shared policy before deploying its immutable reference.

Local hooks are not a security boundary: they can be overridden. GitHub required
checks block merging, not PR creation, and repository administrators can change
the rules. Direct pushes to protected default branches also need the required
status. PR metadata edits trigger asynchronous validation; do not merge while
that validation is pending. Other machines need `chezmoi update`, Node.js,
Git LFS and the hooks-path setting above.

---

## Verify loaded agent rules

Inside Kilo or Delta, ask:

```text
Show me the exact set of agent rules you loaded.
```

After applying changes, start a new Kilo session or Delta thread. The loaded
paths should include the corresponding file below:

```text
Kilo:  ~/.config/kilo/AGENTS.md
Delta: ~/.config/delta/AGENTS.md
Gemini: ~/.gemini/config/AGENTS.md
Copilot: ~/.copilot/copilot-instructions.md
OpenCode: ~/.config/opencode/AGENTS.md
```

On Windows, these paths are under your user profile. Delta may use
`~/.config/delta/AGENT.md` instead if that singular file exists and is
non-empty, because it takes precedence over `AGENTS.md`.

---

## Create a new project

Usually, no action is needed. The global rules load automatically for every
project.

Create a project-level `<repo>/AGENTS.md` only for information that is genuinely
specific to that repository, such as:

- A fragile ordering constraint in an Obsidian plugin.
- The exact Python environment manager, formatter, type checker, and test
  commands for a Python project.
- An unusual build, packaging, release, or deployment process.
- A repository-specific acceptance test or manually verifiable behavior.

Put project-level rules at the repository root. Use a subdirectory
`AGENTS.md` only when a subtree truly has different requirements.

A compact project-level file might look like:

```md
# Agent instructions for <repository>

## Critical behavior

Describe the repository-specific hazard, why it matters, and how to verify the
correct behavior.

## Build and test

Run:

- `npm run build`
- `npm run test:run`

## Local conventions

Describe conventions that the global rules cannot infer.
```

---

## Set up a new computer

No Kilo configuration directory needs to exist in advance. `chezmoi apply`
creates required parent directories, including `~/.config/kilo/`.

Install Kilo and chezmoi in either order. Kilo configuration files that are not
managed by this repository, such as an existing `kilo.jsonc`, can coexist with
the managed global `AGENTS.md`.

For the Git Bash `shell` setting and the PowerShell deny rules, merge the
snippet from [`docs/kilo-config.md`](docs/kilo-config.md) into
`~/.config/kilo/kilo.jsonc`. That file is not managed by chezmoi.

### Windows

Open PowerShell:

```powershell
# Install VS Code and then install the Kilo Code extension from the Marketplace.

# Install chezmoi.
winget install twpayne.chezmoi --accept-source-agreements

# If winget did not update PATH in this shell, open a new PowerShell window.

# Clone and apply the managed Kilo configuration.
chezmoi init https://github.com/notuntoward/kilo-dotfiles.git
chezmoi apply

# Enable the global Git commit-msg hook.
git config --global core.hooksPath "$env:USERPROFILE\.config\kilo\hooks"

# Verify that installed files match the source state.
chezmoi status
chezmoi diff
```

Start a new Kilo session after setup.

### macOS

Open Terminal:

```sh
# Install VS Code and then install the Kilo Code extension from the Marketplace.

# Install chezmoi.
brew install chezmoi

# Clone and apply the managed Kilo configuration.
chezmoi init https://github.com/notuntoward/kilo-dotfiles.git
chezmoi apply

# Enable the global Git commit-msg hook.
git config --global core.hooksPath "$HOME/.config/kilo/hooks"

# Verify that installed files match the source state.
chezmoi status
chezmoi diff
```

Start a new Kilo session after setup.

### Linux

Open a terminal:

```sh
# Install VS Code and then install the Kilo Code extension.

# Install chezmoi. See https://www.chezmoi.io/install/ for the current method.
sh -c "$(curl -fsLS get.chezmoi.io)"

# Clone and apply the managed Kilo configuration.
chezmoi init https://github.com/notuntoward/kilo-dotfiles.git
chezmoi apply

# Enable the global Git commit-msg hook.
git config --global core.hooksPath "$HOME/.config/kilo/hooks"

# Verify that installed files match the source state.
chezmoi status
chezmoi diff
```

Start a new Kilo session after setup.

---

## Troubleshooting

### Kilo still uses PowerShell

Confirm `~/.config/kilo/kilo.jsonc` has the top-level `shell` setting from
[`docs/kilo-config.md`](docs/kilo-config.md), then start a new session. An
existing session keeps the shell it was launched with.

Inside the new session, run:

```sh
printf 'shell=%s\n' "$BASH_VERSION"
```

It must print a bash version. If it does not, confirm
`C:\Program Files\Git\bin\bash.exe` exists and restart Kilo.

### A global-rule change is not taking effect

1. Confirm you edited the canonical source file:
   `dot_config/kilo/AGENTS.md`.
2. Run:

   ```sh
   chezmoi apply
   chezmoi diff
   ```

3. Start a new Kilo session or Delta thread.
4. Ask Kilo or Delta:

   ```text
   Show me the exact set of agent rules you loaded.
   ```

### Delta does not list the managed Personal AGENTS.md

Verify that `~/.config/delta/AGENTS.md` exists and that
`dot_config/delta/AGENTS.md.tmpl` still includes the canonical Kilo source.
Run `chezmoi apply`, then start a new Delta thread. Delta loads the first
non-empty file from `~/.config/delta/AGENT.md` and `AGENTS.md`; a non-empty
singular `AGENT.md` takes precedence.

If a fresh Delta thread does not show another thread's edits, inspect its
actual checkout. Independent threads can have separate isolated worktrees;
Personal AGENTS.md changes do not make their files shared. Continue in the
original thread or explicitly choose an existing local checkout when setting
up a new thread.

### Kilo does not list the global AGENTS.md file

Verify that the installed path exists:

```sh
ls ~/.config/kilo/AGENTS.md
```

On PowerShell:

```powershell
Test-Path "$env:USERPROFILE\.config\kilo\AGENTS.md"
```

If it does not exist, run:

```sh
chezmoi apply
```

If it still does not exist, confirm that the source repository contains:

```text
dot_config/kilo/AGENTS.md
```

### `chezmoi apply` overwrote an installed edit

That is expected when the installed edit was not first imported into the source
repository. If you still have the desired content, use the recovery procedure
in [Recover an accidental installed-file edit](#recover-an-accidental-installed-file-edit).

For future persistent edits, edit the source repository directly.

### I created a Kilo file by hand and want it tracked

Use:

```sh
chezmoi add ~/.config/kilo/<file-name>
```

Then review the new file under `dot_config/kilo/`, commit it, and push it.

### `git push` reports remote changes

Run:

```sh
git pull --rebase
```

Resolve any conflicts in your editor, then run:

```sh
git add <resolved-file>
git rebase --continue
git push
