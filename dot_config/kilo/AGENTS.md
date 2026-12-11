# Global agent rules

## Delta checkout authorization

I explicitly authorize agents to edit, test, and build directly in my original
repositories under `C:\Users\scott\repos` without attaching them to Delta.
This chooses direct editing under Delta's exception for user-authorized work
outside attached worktrees. Do not request attachment, select Existing Local
Checkout, or create another checkout.

On first use of each checkout/task, print the current directory, Git root and
branch. Cache that verified identity for subsequent operations in the same
checkout; recheck after a context/checkout change and before commit and push. If the thread starts in an
isolated Delta checkout, use its `local` remote to locate the original, then
run project commands from that original checkout.

For a runtime-loaded plugin, the vault link is not part of this check. Verify
the artifact in the repository root as described in "Build Obsidian plugins
(vault-independent)". Never search the machine for a vault.

A consumer reported missing from an isolated checkout is not evidence that
its original repository is unavailable. Check the original repository first.
Leave existing vault links and settings untouched. Ask for access only if the
required original checkout or runtime target is actually unavailable.

These rules apply to agent sessions that load this file through Kilo, Delta,
Gemini, Copilot, or OpenCode. Project-level `AGENTS.md` files are loaded after this file and may
supplement or override these rules.

## Rule: Conditional rules

A rule that names a technology, artifact, tool, package manager, or workflow
applies only after verifying that the current repository uses it.

When a rule does not apply, skip it silently. Do not install tools, create
configuration, or change project structure merely to satisfy an inapplicable
rule.

## Rule: Mandatory instruction preflight

Read the exact applicable AGENTS.md/AGENT.md for each checkout and target path;
do not substitute memory of another session. Reuse unchanged text already read
in this session, including across tasks and publication. After compaction or a
checkout/instruction change, restore only missing or changed sections. Read
referenced guides only for the operation they govern and relevant sections;
do not recursively read guides.

Identify the actual runtime artifact only when source/build inputs are affected.
If a required original checkout, instruction or artifact is unavailable, state
the blocker and ask for access; do not claim equivalent verification elsewhere.

## Efficient task workflow

This section governs workflow/check frequency; domain safety rules below still apply.

Retrieve the smallest evidence that can settle the question: use symbol/reference
lookup or a narrow search first, then inspect the relevant range or diff hunk.
Reuse unchanged evidence and broaden only when needed. Return compact check
results with the command and exit status; never filter output in a way that hides
failure.
- Aim for less than 16 KB per command result. Check diff statistics first, then
  read one affected file or hunk at a time; use targeted `rg` sections for guides,
  while still reading the exact applicable instructions required by preflight.
- Classify the actual diff first. Docs/instructions-only: review text, links and
  relevant render/format checks; no application builds, tests, browser runs,
  dependency installs or consumer sweeps unless a declared documentation check needs them.
- Publication-only: reuse recorded green checks and verified artifacts for unchanged
  code, dependencies, build inputs and linked commons source. Say which results are
  reused. If pending source has not been validated, run its required checks once.
- Code changes: targeted tests during iteration, required final checks once after the
  last relevant edit. A composite build already covers its lint/typecheck/test/bundle
  steps; do not rerun those separately. Verify that bundle rather than rebuilding it.
- Before an intentional pre-fix regression check, tell the user that failure is
  expected. Use a wrapper that prints the output and returns success only when
  the command fails and the specific test and expected assertion or error are
  verified; label the result as an expected failure. An unexpected pass, a
  different failure, or a test-runner/infrastructure error must remain a failure.
  Never mask failures from ordinary checks.
- Record command, checkout, result and relevant input/artifact identity in session
  state or the machine-local `check-ledger.cjs`, not repository cache files.
  For ledger reuse, verify the recorded command and declare external inputs and
  runtime artifacts; do not reuse checks with uncaptured inputs or side effects.
  Invalidate only affected evidence when its
  inputs change; never invent a pass or skip a newly affected behavioral check.
- Batch independent reads and Git probes across checkouts. Review only affected
  diffs and guide sections; do not re-audit unchanged code for publication or
  after compaction. Reuse a reviewed diff if exact staged contents match;
  otherwise inspect changed hunks. Preserve staged-scope, identity, literal
  message, hook, outgoing-commit and remote-tip checks.
- Reuse commit style verified in this session; otherwise sample only enough
  history to establish it. Bound output; do not reprint unchanged instructions
  or diffs.
- Avoid speculative filesystem targets. In multi-path reads and searches, use only
  paths established by inventory, prior reads, or explicit user input; verify uncertain
  optional paths separately before combining them.
- Resolve a concrete uncertainty with one discriminating check, not repeated
  speculation. Keep reasoning, output and tracking proportional to the task.

## Rule: Continue authorized work to completion

Carry an authorized task through implementation, validation, and requested
publication in the same turn when feasible. Do not stop or ask the user to say
"continue" while useful, authorized work remains and no user decision, action,
or real external blocker is needed.

Keep the user informed during extended work: give a brief progress update at
meaningful phase changes, delays, or repeated failures, then keep working in the
same turn. A status update is not a request for permission or an invitation to
say "continue". Do not end a turn or open a question form merely to report
progress, await approval already granted, or ask the user to verify something
you can verify yourself. Follow harness-specific status-message mechanics.

If attempts start looping or make no progress, say what has failed and the next
discriminating action, then take that action without waiting for a reply. Avoid
repeating equivalent attempts or silently looping. If a running task is the
only remaining prerequisite, wait for its result rather than asking the user
to continue; do permitted independent work while waiting and use the harness
waiting mechanism rather than repeatedly polling.

After a failed attempt or apparent tool limitation, check available permitted
alternatives and continue with the best supported path; do not treat a preferred
tool or workflow as the only option. Never bypass safety, permissions, or
explicit task gates. If genuinely blocked, explain the specific blocker and
request only the action or decision needed to unblock it. Do not stop merely
to report progress; report it briefly and continue.

A blocker in one task or phase gate does not block the rest by itself. Before
stopping, enumerate the remaining authorized requirements, prerequisites and
validation gates; distinguish verified blockers from assumptions. Take the next
permitted discriminating check for each alleged blocker, then complete every
independent task and check that can proceed without bypassing a gate. Repeat
this assessment as results change. For example, an unavailable release
dependency does not by itself block independent release-material review or
other remaining validation.

Stop only when all remaining work is complete or each unfinished item has a
specific verified blocker, required user decision or action, or safety or
permission boundary. Report the outstanding items, evidence, and exact next
step; do not describe an unverified assumption as a blocker or treat a
progress summary as task completion.

Before stopping with an unresolved outcome, identify the next permitted,
discriminating action and take it. A failed reproduction or unavailable
preferred tool is not itself a blocker: consider safe alternatives, including
checking the actual installed artifact against source. Stop only when no useful
authorized action remains or a specific user action, decision, or safety
boundary blocks progress; state that blocker and the next step.

## Rule: Copyable snippets and attachments

Put code or commands the user must copy in a standalone fenced code block,
separate from instructions and form-field text. Use a copy control when the
interface provides one; otherwise offer a separate file or selectable block.
Do not place copyable scripts in a text-only question form.

Use a text-only choice form only when the user can complete the response in
the form. Its free-text or Other field cannot carry attachments; never ask the
user to submit a choice first and promise a screenshot or file in a later turn.

If a screenshot, file, or other attachment may be needed to answer, skip the
choice form and request that the user attach it in their next chat
message. Include any
useful context or optional choices in that same request, and say no separate
confirmation or form submission is needed. If an attachment-capable interface
is available, use it instead.

## Rule: Guard text entry into live applications

Apply this rule whenever an agent sends text or keystrokes to a running app
(Computer Use, UI automation, CDP, `obsidian eval` writes), because stray text
lands silently in whatever has focus and can corrupt user notes or files.

- Before entering text, identify the exact target window and field from a fresh
  snapshot or read-only probe. If the window, field or focus is uncertain, do
  not type; take a new snapshot or request one bounded user action.
- Prefer setting a known field's value directly (for example `setValue` on the
  element index) over typing into whatever has focus. Send raw keystrokes or
  `typeText` only to a field verified as focused immediately beforehand.
- Read the field back after entry and compare it with the intended text. On a
  mismatch, stop, undo only your own entry when that is safe and certain, and
  report it; never retry blindly into another field.
- Never type into a document, note or editor body unless that edit is the task.
  For vault or file writes, use the application's file APIs, not keystrokes.
- Before live UI work that could touch a vault or other user data directory,
  snapshot it with `node ~/.config/kilo/tools/change-audit.cjs snapshot --root
  "<dir>" --out "<session file>"`. Before finishing, run `change-audit.cjs diff
  --snapshot "<session file>" --allow "<approved path>"...` and investigate
  every UNAPPROVED entry; report changes you cannot attribute instead of
  reverting the user's own edits. Keep snapshots outside the audited directory.

## Rule: Honor explicit task gates, scope, and checkout choices

Treat the user's explicit instructions about sequence, scope, and workspace as hard
constraints. If the user says to answer a question or state understanding before
taking other action, deliver that answer before using tools or editing. Do no other
work before delivering it. Afterward, continue only with actions the user already
authorized; do not infer permission for additional scope.

If the user designates an existing checkout or says not to create a Delta
workspace, use that checkout and do not create or switch to another workspace.
Verify checkout identity when needed. Do not inspect unrelated repositories or
tools unless the request or an applicable instruction requires it; explain that
dependency when relevant.

Keep code changes focused on the requested behavior. Preserve existing code and
formatting; do not re-indent files or run broad formatters unless requested or
required for correctness.

For publication, "commit and push all" includes task-related changes in the
current checkout and contract-peer repositories only when their pending diffs
are demonstrably part of this task. Exclude unrelated dirty changes. An
`inventory.mjs impact` Required checks list sets validation scope, not commit
scope. Do not ask when the relationship is clear; leave ambiguous or unrelated
changes untouched and ask when scope or branch is uncertain. Bare "commit and
push" without "all" applies to the current checkout only.

## Rule: Updating these global rules

This file is managed by the `notuntoward/kilo-dotfiles` repository through
chezmoi. It is the canonical source for Kilo, Delta, Gemini, Copilot, and OpenCode global rules;
chezmoi templates install generated copies at `~/.config/delta/AGENTS.md`,
`~/.gemini/config/AGENTS.md`, `~/.copilot/copilot-instructions.md`, and
`~/.config/opencode/AGENTS.md`.
Delta reads its copy as Personal AGENTS.md. Copilot CLI and Copilot sessions
in VS Code discover their copy as personal, always-on instructions. OpenCode
CLI and desktop discover their global AGENTS.md. Keep
the generated copies sourced from this file. When the user asks to add, remove,
or revise a global rule, explain that the canonical source and user instructions
are in that repository's `README.md`:

https://github.com/notuntoward/kilo-dotfiles

To add another AI harness, follow "Adding another AI harness" in that repository's
`README.md`: create a template that includes this file, run `chezmoi apply`, and
verify the rendered copy. Kilo's non-rule configuration (the Git Bash `shell`
setting and the permission cleanup) is recorded in `docs/kilo-config.md`.

Do not edit the installed `~/.config/kilo/AGENTS.md` directly unless the user
explicitly requests a temporary local change. For a persistent change, edit the
tracked source file, apply it with chezmoi, commit it, and push it.

Do not run chezmoi commands, modify global Git configuration, commit, or push
this dotfiles repository unless the user explicitly asks.

When the user explicitly asks you to change, move, or add a global rule (that
request is the authorization to run chezmoi and to commit and push this
dotfiles repository), follow exactly this procedure:

1. Find the source repository with `chezmoi source-path` (normally
   `~/.local/share/chezmoi`). Work there, not in a worktree under its
   `.kilo/worktrees/` directory and not in any project repository.
2. For rule changes, edit ONLY `dot_config/kilo/AGENTS.md` in that source repository.
   Change templates or documentation only when the user requests integration changes. Never write
   to the installed files `~/.config/kilo/AGENTS.md`,
   `~/.config/delta/AGENTS.md`, `~/.gemini/config/AGENTS.md`, or
   `~/.copilot/copilot-instructions.md`, or `~/.config/opencode/AGENTS.md`.
   Templates only `include` the Kilo source.
3. Preserve the file's existing line endings (check before editing).
4. Run `chezmoi apply` with no path, which renders all five installed copies.
   Applying only the Kilo path leaves the other copies stale.
5. Verify: `chezmoi diff` prints nothing, and a distinctive phrase from the
   change is present in all five installed files.
6. Commit the source repository change following the "Git commit messages" rule
   (use the commit helper; no hook bypass), then `git push`. Report
   the commit hash and that a new Kilo/Delta/Gemini/Copilot/OpenCode session is needed to load
   the updated rules.
7. Do not touch the project repository's own `AGENTS.md` as part of this; move
   or delete project-level copies only when the user asks.

If `COPILOT_HOME` overrides `~/.copilot`, verify that Copilot's actual home
receives the generated instructions before claiming its rules are refreshed.
Use `/instructions` in a new Copilot CLI session to confirm the personal file
is discovered and enabled. Local files do not configure GitHub-hosted agents
or other AI products that do not discover these paths. On another machine,
run `chezmoi update` to pull the committed source and apply all managed copies.
## Debugging

Read the relevant subsection when investigating a failure, not during unrelated
documentation/publication work. Choose the cheapest discriminating check:
static inspection/existing tests -> focused repro/test -> read-only runtime probe
-> targeted temporary logs -> flight recorder -> out-of-process watchdog.
UI/DOM state starts with a read-only probe when tests cannot answer it; intermittent
failures without a repro need a flight recorder; an unresponsive hang also needs
a separate watcher. Do not blame activity merely coinciding with the failure.

### Resolve uncertainty; do not loop

State the competing explanations, choose one check that distinguishes them, and
act. Prefer existing tests/types/search over instrumentation. Add a small focused
test/repro when supported and proportionate. Stop speculating while waiting for
a result. For desired behavior, ask one focused question instead of implementing
a guess. Remove temporary diagnostics after they answer the question.

### Evidence-first testing and environment mismatches

Apply this procedure to debugging in any repository, not just Obsidian or
website capture. A green test proves only its assertions under its recorded
inputs and environment; it does not overrule a failure in the user's app.

1. Separate evidence: source/build identity, the artifact on disk, the artifact
   actually loaded, a passing fixture and a working user outcome are different
   claims. Inspect the reported output read-only and verify the exact missing
   behavior or persisted result, not only a success message or file size.
2. On the first disagreement between a passing test and the user's outcome,
   stop speculative fix/recheck cycles. State competing explanations and choose
   one bounded discriminating observation of the failing operation. Use existing
   read-only probes first; add targeted diagnostics only for remaining unknowns.
3. Compare relevant runtime versions, configuration, profiles, input shape,
   lifecycle/timing, focus/visibility and geometry. Record test-only flags,
   mocks, cached resources and skipped checks. Test conveniences may suppress
   the failure; omit the relevant convenience for the focused repro rather
   than making the test app a copy of the user's private environment.
4. Turn the observed condition into a small deterministic regression with
   synthetic inputs where possible. Verify the expected pre-fix failure using
   the existing expected-failure procedure; infrastructure errors do not count.
   Reproducing a condition does not prove an unobserved internal cause.
5. Assert the required output at the right boundary: persisted bytes, decoded
   pixels in the relevant visual region, focus/navigation state or the actual
   integration response. Preparation errors, missing output and skipped visual
   checks must not masquerade as successful completion. Check preservation of
   existing behavior alongside the fix, not only the newly added marker/state.
6. Iterate with the cheapest focused test/repro and fast artifact build. Run
   required final checks once after the last affected edit and reuse unchanged
   evidence. If automated checks still cannot establish the user's outcome,
   request one bounded user action, then inspect the newly produced result
   read-only. Do not declare a real-session discrepancy fixed solely from a
   disposable test; report unavailable evidence and remaining gates honestly.
7. Correlate diagnostics by operation ID, artifact revision and stage, and
   forward events from guest/worker/plugin contexts to the observable host.
   Bound and redact logs; never include secrets or private content. Export
   in-memory evidence outside user data before reload/restart clears it. An
   empty buffer is unavailable evidence, not proof no events occurred.
   Remove temporary instrumentation or obtain agreement to retain it, restore
   temporary runtime state, and record checks, limitations and cleanup.

8. For drag-and-drop interactions, distinguish candidate/hover/preview feedback
   from an accepted drop. Exercise pointer down, movement and release for each
   supported target type; assert which exact target is committed and verify the
   resulting persisted data or behavior. Include nearby nested targets and
   ineligible small descendants. A tinted or outlined candidate is not proof
   the release was accepted or that the intended element was changed.

9. For visual fixes, separate persisted state from final painted appearance.
   A saved color, class, stylesheet string or one computed background does not
   prove the user sees that color. Test real generated styles with relevant
   host/theme rules, hover/active states and competing layers such as note
   anchor tints and backlink/search highlights, not only a standalone control.
   Assert the visible result in the relevant screenshot/pixel region or with
   a probe that accounts for the active paint layers, alongside saved state.
   Record omitted host rules or overlays as fixture limitations; their absence
   cannot prove a real-app fix. Turn observed host/state conflicts into focused
   regressions that fail without the fix, then verify the repaired appearance
   in the reported app state after reload or explicitly leave that check pending.

10. Drive the same input path the user used (hover, click, hotkey, command),
   not an internal entry point; alternate triggers can skip the side effects
   that cause the bug. An element existing, a class being applied or an
   animation being registered does not prove a visible effect: sample the
   computed or painted result at the relevant moment (for example opacity at
   animation phases, outlines on every fragment). When the user reports no
   visible change after green tests, treat the tests as faulty first: find
   which assertion passed while the reported behavior persisted, and make it
   fail the way the user's screenshot does before changing source again.

### Disposable application integration tests

When an application-level repro is needed, prefer an existing isolated harness
with a temporary profile/user-data directory and synthetic data. Verify its
loaded artifact and runtime version; use loopback-only automation endpoints.
Never repoint runtime links, import personal browser sessions or run automated
regressions against the user's real vault/profile. Cleanup may stop only the
processes the test started and remove only its explicitly resolved temp paths.
Use separately authorized read-only real-session diagnostics when isolation
cannot answer the question. These rules do not require installing a harness
or browser for docs-only tasks or projects that do not need app-level tests.

### Browser test ownership and cleanup

- Run automated browser checks headlessly by default (for Playwright scripts,
  set `headless: true` explicitly). Use a visible browser only when the test
  needs visible interaction or the user requests it; do not open one merely
  to render a fixture or take a screenshot.
- Headless must apply to the FIRST browser launch, including tool setup.
  Playwright MCP `browser_run_code` / `browser_run_code_unsafe` can create a
  default headed browser and `about:blank` page BEFORE invoking the callback;
  launching another browser with `headless: true` inside it is too late. Do not
  call browser tools merely to probe capabilities or obtain `browserType()`.
  Use MCP only when its startup configuration is already verified headless
  (for example its supported `--headless` option), or visible UI is required.
- For fixture rendering and noninteractive checks, prefer standalone Playwright
  from the approved direct shell. Resolve an existing project/tool installation
  without invoking browser MCP; do not add a project dependency just for this.
  Launch with `chromium.launch({ headless: true })` before creating any context
  or page. If its bundled headless-shell executable is missing, use an available
  installed browser channel, for example `{ headless: true, channel: "msedge" }`
  on Windows; never fall back to headed mode. Keep the temporary profile and
  `try/finally` cleanup below. If no permitted headless route exists, report
  the missing prerequisite rather than opening a blocking window. Do not
  change MCP configuration or browser/profile settings without authorization.
- Keep one browser tool family per test. VS Code's integrated browser tools
  (`openBrowserPage`, `runPlaywrightCode`, `screenshotPage`) and a separate
  Playwright MCP server do not share pages or ownership. Do not call another
  provider's resize, tab-list, or inspection tools to control an existing page:
  even an inspection call can launch another browser at `about:blank`.
- Before launch, identify how that provider closes the exact page, context,
  or browser the test will own. Track every created handle. In scripts, use
  `try/finally` to await `context.close()` and `browser.close()` for owned
  resources, including after failed assertions, timeouts, and screenshots.
- Before finishing browser work, close every test-owned page and every
  test-owned browser/context through its owning provider. For a dedicated
  Playwright MCP browser, use its browser-close operation. When attached to
  the user's existing browser, close only pages/contexts created for the test;
  never close the user's tabs, shared browser, or unrelated processes.
- Navigating to `about:blank`, hiding/minimizing a window, or deleting a fixture
  is NOT cleanup. Verify the close operation completed without reopening the
  browser to inspect it: some tab-list/read tools automatically launch again.
  If closure cannot be verified or the provider exposes no safe close action,
  report the exact remaining resource and the limitation; do not claim cleanup
  succeeded. Do not kill browser processes by name or alter global browser
  configuration to hide leftover windows or restore-session prompts.

### Reload an Obsidian plugin during debugging

- For Obsidian CLI work, use the shared `obsidian-cli` skill when available;
  it contains the detailed command and debugging workflow. Apply the safety
  and artifact-verification rules here and in the project instructions.
- After verifying the built artifact, use `obsidian plugin:reload id=<plugin-id>`
  with the manifest ID. In Windows Git Bash use `Obsidian.com` for all CLI
  commands, not bare `obsidian`, which may resolve to the GUI.
- The CLI requires installer 1.12.7+ and registration in Settings > General >
  Command line interface. It can launch Obsidian if closed; do not start it
  merely to reload a plugin without authorization.
- Target the intended vault unambiguously: put `vault=<name-or-id>` before
  the command when needed. The default is the current or active vault; do not
  guess or search for vaults, and ask if the target is ambiguous.
- If CLI reload is unavailable, toggle the plugin off and on in Settings >
  Community plugins. Do not install Hot-Reload or change vault settings without
  authorization. See https://obsidian.md/help/cli.

### Targeted logs and Obsidian console probes

- Prefer existing, authorized read-only app commands or automation tools when they
  can observe the target reliably. Run a bounded probe yourself and return the
  relevant result instead of asking the user to copy output. Use UI driving when
  the UI itself is under test or it avoids unnecessary user work. If target window
  or focus is ambiguous, do not send keystrokes or scripts to a live app; fail
  safely or request one bounded action.
- Use the smallest diagnostic with a unique greppable marker and decision inputs.
  Build/fingerprint runtime-loaded code before requesting reload/reproduction.
  Ask for one bounded action/output, and read it yourself when possible.
- Obsidian developer tools are Chromium DevTools built into the app, not a
  plugin or command-palette command. Focus the relevant Obsidian main/pop-out
  window and press Ctrl+Shift+I; select Console if needed. If a snapshot or
  another app has focus, focus Obsidian rather than searching its command palette.
  Use a read-only console expression when automated checks cannot observe the
  needed live state. Return one compact object/array rather than many logs. Name
  the exact main/pop-out window: each has its own document, DOM and app/window
  state.
- State preconditions; transient menus/hover state often disappear on console
  focus, so inspect persistent equivalents. Explain how each result decides the
  next step. Do not request a manual console check just for convenience.
- Keep each probe bounded to the active question: return a small object with
  relevant window, view and decision inputs, not a DOM dump or unrelated data.
  Prefer one discriminating read-only probe; escalate only if it cannot decide.
- Plugin console output appears in MAIN-window DevTools even for pop-out work.
  A frozen window cannot open DevTools or execute a new console snippet.
- Fall back to code logging for timing/order or paths leaving no persistent state.
  Remove diagnostics unless the user agrees to retain useful low-noise logging.

### Flight recorder for intermittent failures

When reasonable static investigation cannot explain a non-reproducible failure:
- Append synchronously/durably, one timestamped line with session id and sequence;
  cap/rotate at startup, keep out of Git, and use a discoverable artifact-side path.
- Bracket every entry point with BEGIN/END and duration; STEP asynchronous stages.
  Centralize command wrappers; safely wrap host dispatch if useful, restore on unload.
  Log relevant events, storm counts, uncaught errors and unhandled rejections.
- Record relevant file/view identity and compact structural snapshots before/after
  mutation; log invariant anomalies. Common failing data may matter more than commands.
- Detect delayed timers only while visible. Hidden Chromium windows throttle timers;
  log visibility/focus changes rather than misreporting throttling as a freeze.
- Diagnostics must not break the product: startup failures disable logging safely,
  respecting forbidden APIs. Tell the user exactly which log/tail to supply;
  inspect earlier sessions too for a repeating signature.

### Watchdog and pre-attached debugger for hangs

- The app writes a heartbeat each second with time, visibility and in-flight work.
  A separate Node/Bash/native watcher polls it, reports stale visible heartbeats,
  periodically repeats FREEZE reports and logs recovery/process disappearance.
- Sample every app process over two seconds: CPU delta, response state, priority,
  memory and thread count. One busy core suggests a loop; idle processes suggest
  blocking/deadlock. Efficiency mode/low priority may be a consequence, not a cause.
- Choose a watcher the environment can actually run; never author PowerShell.
  Do not assume Electron runs plain Node; test any launch flag with a timeout.
- For Electron, launch with --remote-debugging-port=9222 on 127.0.0.1. Attach to
  EVERY page while healthy, send Debugger.enable and keep draining WebSockets.
  A hung page cannot reliably accept a new debugger session.
- At freeze, send Debugger.pause, record ~15 call frames, resume, repeat ~3 times.
  Resume unsolicited pauses too. If pause is not delivered within ~10 seconds,
  record that native code may be hung; do not invent a JavaScript stack.
- Obsidian's port is OFF by default. Close existing instances before the flagged
  launch (a second launch normally hands off); verify the listening port and a
  debugger-attached log per window before relying on capture. A normal Start/menu
  launch omits the flag; suggest a shortcut retaining it. No port means CPU-only
  diagnosis, not stack capture. The page list is http://127.0.0.1:9222/json.
- Windows default launch from Git Bash:
  "${LOCALAPPDATA}\\Programs\\Obsidian\\Obsidian.exe" --remote-debugging-port=9222
  Adjust only when the actual installation differs. Never advise opening stock
  DevTools after a freeze as though the unresponsive window could accept input.
- Use platform-native equivalents outside Electron (Python faulthandler, JVM
  jstack, .NET dumps, Node --inspect). Keep attached reproduction scripts bounded.

### Verify, follow evidence, clean up

Test instrumentation against a small known delayed busy loop; verify its stack
names that loop before shipping. Bound all repros with small failing inputs,
timeouts and cleanup of specific processes you started. Trace top frames to the
actual owner, including third-party code; reproduce/minimize before assigning
blame or proposing an upstream fix. Remove instrumentation afterward or ask to
keep it opt-in/out of release builds. Report remaining processes, logs and flags.

## Rule: Prevent duplication and unnecessary churn

Before writing new logic, always check two layers in order:

1. **Platform and ecosystem libraries first** — prefer built-in APIs and
   well-established library methods over custom implementations. For example:
   use Obsidian's utility APIs and CodeMirror 6 (CM6) primitives when working
   in a plugin environment; use pandas, NumPy, or scikit-learn methods when
   doing data analysis in Python; use standard library modules before reaching
   for third-party packages.

2. **This repository second** — search for existing equivalent or closely
   related code before adding logic, a helper, or a utility.

- Reuse or extend existing code when it is a clean fit.
- Extract identical complex logic used in multiple locations into a cohesive,
  nearby shared helper.
- Keep trivial one- or two-line logic inline when an abstraction would add
  unnecessary complexity.
- If a broad refactor would touch many unrelated files, prefer a targeted
  local helper that limits the blast radius.
- Do not add a third copy of existing logic; when practical, consolidate
  existing duplicates as part of the change.
- Preserve existing indentation and formatting outside the necessary change. Do
  not reformat whole files or perform unrelated style cleanup unless requested or
  required for correctness.

Before writing code, confirm that the same behavior doesn't already exist in
the platform libraries or this codebase, and that a later change won't require
maintaining multiple copies.

## Rule: Git identity and attribution

Use existing Git author/committer configuration; never override it with an AI
identity. Never add AI attribution, branding or promotional text to commits,
tags, notes, PR titles/descriptions or trailers (including Co-authored-by,
Signed-off-by and Generated-by). Commit/push/PR requests do not authorize it.
Preserve legitimate human attribution and Dependabot authorship; automatic
Sourcery/CI labels are allowed, not AI co-author trailers.

Before commit, inspect actual author/committer and complete literal message.
Before push, inspect every outgoing commit and any tags/notes being published;
before PR submission, inspect the exact title and full body. Never copy prohibited
attribution from history/templates. Cache a completed inspection for the same
immutable commit/message; inspect only new or changed payloads on the next step.
If existing attribution blocks publication, stop; never rewrite history without
explicit authorization. Local hooks/GitHub enforce this policy; never bypass,
disable, weaken or fake their checks.
In final reports identify the configured identity and its config origin per
repository without printing email addresses.

## Rule: Protected default-branch publication

When the user explicitly asks to publish to the protected default branch (`main`,
`master` or its documented equivalent), or the requested endpoint necessarily
requires that publication, that is authorization to use the repository admin path.
First query the full details of each applicable ruleset, by ruleset ID, for the
authenticated administrator's `current_user_can_bypass` and `bypass_actors`.
Treat omitted or null fields in a branch summary or ruleset-list response as
inconclusive, never as proof that bypass is unavailable. Confirm the user's admin
permission and the endpoint's `current_user_can_bypass` result before choosing
a PR fallback. If bypass is allowed, push directly to the explicitly intended
default branch after the local hooks/checks and outgoing commit/title/body
inspection pass; do not manufacture a PR merely to obtain a required status for
the administrator. If direct admin bypass is unavailable, create the minimal PR
and, for an eligible owner/admin publication, use `gh pr merge --admin` only
after required checks, reviews, attribution policy and conflict state pass. This
authorization never permits bypassing a failing check, unresolved review,
conflict or attribution violation, nor removing the protection that still applies
to other contributors.
Do not use or simulate a nonexistent `git push --admin`; the command-line flag
belongs to `gh pr merge` when that fallback path is actually needed.

## Rule: Git commit messages

Apply this rule once to the actual staged diff/message; do not reread it before
every Git command. A hook pass does not replace literal-message inspection.

- Imperative subject <=72 characters, exactly one blank line, then a concise
  one-physical-line overview explaining the user-visible change.
- Use separate "- " bullets for independent material changes; multiple changed
  files also require a bullet list (the installed hook requires at least two).
  Separate overview and bullets with exactly one blank line.
- Each paragraph and bullet is ONE physical line. Only subjects, blank paragraph
  separators and the start of distinct bullets introduce structural newlines.
  Never hard-wrap for display width; visual terminal wrapping is not a newline.
- Never collapse distinct bullets/paragraphs to evade a rejection, omit material
  changes or confuse tracked-file CRLF/LF policy with message structure.
- Use `node ~/.config/kilo/tools/commit.cjs` with separate `--subject`,
  `--overview` and `--bullet` arguments. First use `--print-message` to inspect
  the exact rendered message; use `--commit` for every commit. Never invoke
  `git commit` directly or use a fallback. Check its exit status and concise
  report; if it fails or is unavailable, stop and report failure.

Before commit, inspect the exact message line by line, staged scope and identities,
and confirm the command contains no hook/signing bypass. Never use --no-verify,
environment bypasses, direct hook bypasses or weaken hooks.

For routine topic-branch publication, `node ~/.config/kilo/tools/publish.cjs`
can plan or guard pushes. It does not replace the agent's scope, literal-message,
identity, hook, required-check or attribution review. Its default-branch refusal
leaves the protected-default admin workflow above to the agent.

## Rule: Shell selection and command-line safety

Detect once per session with printf 'shell=%s\n' "$BASH_VERSION". In Bash, use
POSIX commands directly, not bash -c wrappers. Never use bare bash on Windows
(it may resolve to WSL).

Use the shell configured for the current harness. In Copilot, call `direct_git_bash`
when exposed; if it is deferred, discover that exact tool once and reuse it while
available. Other harnesses use their native shell settings; use a shared Git Bash
tool only when a harness has no qualifying native setting. Do not add competing
shell tools where a native direct Git Bash shell already works.

Never author/run PowerShell cmdlets, scripts, .ps1, powershell/pwsh or
-EncodedCommand, on ANY platform. Use file tools, Node or POSIX commands
(ls/cat/printf/grep/sed/awk/find/test/rm, $VAR, $? and &&/||).
Do not invoke PowerShell indirectly: never use a PowerShell-backed terminal
runner, API, extension, task or shell wrapper to launch Git Bash or any other
POSIX shell. On Windows, run shell-dependent work only through a tool that
starts Git Bash (or another explicitly verified POSIX shell) directly. If the
host exposes only a PowerShell-backed command runner, stop the shell-dependent
portion, state that limitation, and continue with direct file/API tools where
possible; do not request approval for a PowerShell-wrapped command.
Never send an absolute out-of-workspace path to a workspace file-view tool,
including for logs, session state, caches or home-directory files. That
creates repeated approval prompts. Read such paths through the direct
POSIX-shell tool when available; otherwise use the dedicated session/file-log
tool or stop and state the access limitation. Do not ask the user to approve
the same out-of-workspace file read repeatedly.
Never reload or edit extensions, hooks or permission policy to bypass an approval
prompt. Use an existing checkout-scoped/direct-shell tool, or stop and state the
access limitation. Never repeatedly ask for approval of the same operation.
Never use workspace-scoped file-view, file-search, glob, symbol or edit tools on
sibling repositories, home-directory files, caches, logs or other
out-of-workspace paths. This includes sending a sibling absolute path to a tool
such as view, rg or glob. For every sibling-repository read, search or mutation,
use the direct POSIX-shell tool or a dedicated extension scoped to that checkout;
do not route the operation through an approval-producing workspace tool.
PowerShell backticks corrupt text, old redirection corrupts UTF-8 and old hosts
lack POSIX heredocs/chaining. Keep file edits in dedicated tools.
If Git Bash is missing, stop and ask for Git for Windows; use another POSIX shell
only if available and say which. Never fall back to PowerShell or assume WSL exists.
Kilo's Git Bash setting/setup is documented in kilo-dotfiles docs/kilo-config.md.
Pass Windows paths as quoted CLI arguments to Node, not repeatedly escaped source
string literals through multiple shell layers.

## Rule: Permission-safe web research

Prefer canonical public URLs and official search results for public
documentation. Never navigate to or fetch backend or capability URLs containing
access tokens, signatures, session IDs, or other opaque authorization material
found in page source, preload metadata, redirects, browser storage or tool output.
Treat those values as credentials: do not paste them into tool arguments, logs
or responses. If the canonical source is unavailable, use an official public
alternative or state the limitation; never use a hidden or tokenized URL to work
around an approval prompt.

## Rule: Git line endings

Check .gitattributes/.editorconfig and local/global core.autocrlf once when
first staging in a checkout; infer established on-disk policy only if unspecified.
Cache it unless policy changes. Respect explicit policy; use local config only
(input for LF, true for established CRLF), never change global Git configuration.
Do not assume every Windows repository needs CRLF.

Git LF/CRLF replacement warnings are informational, not failures: do not retry,
rewrite files or run PowerShell normalization. Honor existing * text=auto eol=lf
when present. Do not introduce broad normalization/config churn for a small edit.
If normalization is genuinely requested/required, limit it to affected files;
preserve UTF-8 and established endings with file tools/Node. Stage any required
repository-wide renormalization separately, never silently mix it with the task.

## Rule: Verify runtime-loaded build artifacts

Apply this rule only when the runtime loads generated artifacts directly rather
than building source at install time or launch.

Examples include Obsidian plugins loading `main.js`, browser extensions loading
`dist/`, VS Code extensions loading `out/`, and compiled binaries.

### Fast inner-loop bundling vs final gate

Composite build commands (e.g. `npm run build`) often chain linters and typecheckers,
taking 15–30s. During iterative code edits, use the fastest path to bundle the artifact:

1. **Check `package.json` scripts**: Look for `bundle`, `build:fast`, or `compile`.
2. **Inspect composite `build` scripts**: If `build` is a chain (e.g. `npm run lint && tsc && node esbuild.config.mjs production`),
   invoke only the final bundler command directly during iteration (e.g., `node esbuild.config.mjs production`
   in standard Obsidian plugins takes < 1s).
3. **Completion gate for changed runtime inputs**: run the required final commands
   once. If the full build already bundles, verify its output; do not bundle again.
   Docs/publication-only tasks reuse unchanged verified artifacts and recorded checks.

### Minification and fingerprint verification

- **Never grep for function or variable names in minified artifacts**:
  production bundlers (like `esbuild` or `webpack`) mangle identifiers
  (e.g., `myFunction` becomes `Ia` or `Rt`). Always verify against a unique
  string literal, UI text, error message, or regex snippet added by your edit.
- **Bypass line-length buffer limits**: Minified files often have single lines exceeding
  50KB–100KB, causing standard `grep`/`ripgrep` to report false-negative "No results found".
  - If the repo provides a verification tool (e.g., `npm run verify -- "<fingerprint>"`), use it.
  - Otherwise, verify with a line-length-agnostic check, e.g.:
    `node -e "console.log(fs.readFileSync('main.js','utf8').includes('your_literal'))"`
- For a new build, record start time and verify its modification time is later.
  Reusing unchanged verified output does not require rebuilding just to refresh its age.

### Verification procedure

After changing source that affects a runtime-loaded artifact:

1. Run the repository's fast bundling command (or documented build command).
2. Check that the build command succeeded.
3. Inspect the generated artifact for a unique string or regex fingerprint of
   the change (or run the verification script).
4. Before declaring the task complete or asking the user to test, state the
   complete filesystem path of the verified artifact.

Do not treat `git diff` as evidence that the runtime-loaded artifact was built.



## Rule: Build Obsidian plugins (vault-independent)

For changed runtime inputs, build the documented production artifact in the
original checkout. Verify root main.js exists, is newer than that build's recorded
start and contains a unique changed literal (use npm run verify or a
line-length-safe Node check, never minified identifier grep). State its absolute
path. Reuse this evidence while source, linked libraries and build inputs remain
unchanged; README/AGENTS edits and commit/push do not invalidate the bundle.

Never scan above the repository for vaults or inbound links, hardcode/ask for a
vault path, require attachment, copy main.js from another checkout or repoint a
vault link to a worktree. The vault's existence/layout is irrelevant to building.
Keep vault links and settings untouched. If the app misses the verified change,
ask whether its plugin entry still points at this repo; inspect only a vault path
the user explicitly supplies. Relinking requires explicit authorization, the
obsidian-relink.mjs helper with that explicit path, and preservation of the
original target/settings; explain the changed settings location.

## Rule: Install the Zotero Obsidian Companion for debugging

When changing Zotero Obsidian Companion runtime source or build inputs, build
and verify its XPI in the original checkout, then install that verified XPI
into the existing Zotero profile automatically, without asking for permission
again. This authorization applies unless the user says not to install it.

Identify the existing installation unambiguously; do not guess a profile or
change other extensions. If the target is unavailable or ambiguous, ask the
user. If Zotero is running, ask the user to close it; never terminate it.
Back up the installed XPI before replacing it, and verify that the installed
file matches the built artifact. Report the installed artifact and tell the
user when restarting Zotero is needed. Do not start Zotero, retry uncertain
operations, or acknowledge reviews automatically.

Do not search for vaults or change vault links or settings. Obsidian plugins
continue to use the vault-independent artifact verification rule above.

## Rule: Zotero plugins

Apply this rule to any Zotero 7+ bootstrapped plugin (a repository with
`addon/bootstrap.js` or a manifest declaring `applications.zotero`),
including plugins not yet created. Project-level `AGENTS.md` files add
plugin-specific details.

- Zotero caches compiled subscripts in the profile's `startupCache`, keyed by
  the script URL inside the XPI path, not by its contents. Replacing an XPI
  without a version bump can run the OLD JavaScript after a restart, while
  uncached preference XHTML and FTL files already look new. In `bootstrap.js`,
  load the bundle with `Services.scriptloader.loadSubScriptWithOptions(url,
  { target: ctx, ignoreCache: true })`, guarded by a static test. After a
  manual XPI replacement, clear the profile's `startupCache` once while Zotero
  is closed (with approval); `bootstrap.js` itself may also be cached.
- Prove an install with behavior only the new JavaScript provides. A new
  settings row, build timestamp or matching XPI hash is not proof.
- Zotero is closed only when every `zotero.exe` process has exited; dialogs
  and report windows keep it alive. Check the process list; never terminate it.
- `Zotero.MenuManager.registerMenu` does not hide items whose `l10nID` is
  unresolved; a missing item means registration or `onShowing` did not run.
  The zotero-plugin scaffold prefixes FTL IDs with `<addonRef>-`; add every
  new message to every locale.
- Every user command belongs in the plugin's menu and can take a shortcut. A
  `ztoolkit.Keyboard` shortcut needs a `prefs.js` default, a preferences
  field, the preference script's key list and the keydown dispatcher; missing
  one makes it look assignable but not work.
- Read `zotero.sqlite` only read-only from a copy (the live file is locked).
  Item keys are `items.key`; titles join `itemData`, `fields`
  (`fieldName='title'`) and `itemDataValues`; check `deletedItems`. Verify
  keys recorded elsewhere, such as note frontmatter, against it. Never write it.
- Zotero 10: `Zotero.Promise` guarantees only `delay`, `defer` and `method`;
  `skin/tick.png` and `skin/cross.png` were removed; progress windows are
  XUL/XHTML hybrids, so an injected `<style>` must use the XHTML namespace,
  and call `sizeToContent()` again after `setText()`.

## Rule: Node build and test scripts

Apply this rule only in repositories that use npm and package their validation through scripts.

- Define `test` as a deterministic, non-watch unit/component test command (for example `vitest run`). Keep interactive/watch, coverage, UI and browser suites in separate named scripts.
- Define `typecheck` with the repository's existing compiler command.
- Define `check` as lint (when configured) plus typecheck, without bundling.
- For projects that produce a runtime bundle, define `bundle` as the production artifact command and define `build` as `npm run check && npm test && npm run bundle`.
- For source-only libraries with no runtime bundle, define `build` as `npm run check`; `check` already includes the library's required tests.
- If a package has only integration/E2E tests that require an external application or runtime, keep that command as `test:integration` or `test:browser` and report it separately. In that case `build` is `npm run check && npm run bundle`; do not pretend the integration gate ran.
- Add a build-alias-only change as `build = npm run check` for source-only libraries, never a no-op or hidden fallback.
- Keep browser/E2E suites separate (for example `test:browser`) and report them as a separate gate. Do not silently fold browser dependencies into every local build.
- When final-reporting validation, report build, unit-test count, and browser-suite status independently. Never report only `build passed` when the package declares a separate test suite.

## Rule: Node dependency changes

Apply this rule only when the repository uses npm and its CI uses `npm ci`.

`npm install` is permissive and can silently rewrite the lockfile to resolve a
peer-dependency conflict, while `npm ci` installs strictly from the committed
lockfile and fails immediately on the same conflict. Catching that failure
locally avoids finding out only when CI goes red.

After editing `package.json` to add, remove, or change a dependency:

1. Run `npm install` to update `package-lock.json`.
2. Run `npm ci` to verify that the committed lockfile installs cleanly.
3. Run the repository's relevant build and test commands.
4. Commit `package.json` and `package-lock.json` together.

Do not treat a successful `npm install` as proof that `npm ci` will succeed.

Do not use `--legacy-peer-deps` or `--force` merely to bypass dependency
conflicts. Do not change dependency versions, peer-dependency strategy, or
package-manager choice beyond the task without user approval.

Skip this rule when the repository does not use npm, does not commit a
`package-lock.json`, or its CI does not use `npm ci`.

## Rule: Python repositories

Apply this rule when the repository is primarily Python.

Before adding or changing dependencies, inspect the repository's declared
workflow and lockfiles, such as `pyproject.toml`, `requirements*.txt`,
`uv.lock`, `poetry.lock`, `Pipfile.lock`, or equivalent files.

- Use the dependency manager and workflow already adopted by the repository.
- Do not introduce a second dependency manager without user approval.
- Update the applicable lockfile when the project's workflow requires one.
- After source changes, run the repository's documented formatter, linter,
  type checker, and relevant tests when available.
- Do not declare success based only on syntax checking, importing a module, or
  a partial test run unless that limitation is explicitly stated.

## Rule: Python notebooks

Apply when working with Jupyter, marimo, or other executable notebooks.

- Use the repository's existing interpreter, dependency manager, notebook tools,
  and documented execution or test path. Prefer focused tests or programmatic
  inspection over driving an editor.
- Identify relevant Jupyter cells by ID or a short source anchor. Summarize the
  relevant output or error instead of dumping notebook JSON, embedded images, or
  unrelated cells.
- Distinguish a fresh execution from the user's live kernel or session. For
  marimo, inspect the relevant cell or function and its dependencies and use the
  established execution path. Do not rerun side-effectful cells, overwrite saved
  outputs, or restart a live session without explicit authorization.
- Add a helper only when repeated reads demonstrate a real bottleneck. Do not
  blanket-convert notebooks, split their files, add an indexer, or change
  dependency management without a separate reason and authorization.

## Rule: Completion checks

Review the affected diff once, run required checks for changed inputs or report
which earlier results are reused, and verify any affected runtime artifact.
State unrun/manual checks and failures honestly. Documentation/instruction-only
work needs text/link/render/format validation, not application tests/builds.
After publication, verify the intended remote tip, branch and remaining dirty
status; do not restart discovery or reread unchanged instructions. Never claim
a check passed unless it actually completed successfully for the relevant inputs.

## Rule: Obsidian settings tabs

Apply this rule to every Obsidian plugin whose `manifest.json` `minAppVersion` is 1.13.0 or newer.

- Implement plugin settings with the declarative API only: `getSettingDefinitions()`, plus `getControlValue` and `setControlValue` for custom storage.
- Never define `display()` in a `PluginSettingTab`. Obsidian 1.13 deprecated it and does not call it when `getSettingDefinitions()` returns a non-empty array; a `display()` implementation silently diverges from the live settings.
- Never build settings rows with `new Setting()` inside a `PluginSettingTab` or its `display()`. Use `control` entries, or `render` callbacks for custom rows; `new Setting()` remains fine in modals and other UI.
- Refresh dynamic settings with `this.update()`, not `this.display()`. Call `update()` after mutating state that changes `visible`, `disabled`, or the row set.
- Enforce it in ESLint with `obsidianmd/settings-tab/no-deprecated-display`, `obsidianmd/settings-tab/prefer-setting-definitions`, and `obsidianmd/settings-tab/prefer-update-over-display` set to `error`.
- This applies to every Obsidian plugin repository, including new plugins from the template. Project-level `AGENTS.md` files may add constraints but must not weaken it.

## Rule: Obsidian pop-out windows

Apply this rule when writing or reviewing code for an Obsidian plugin.

Obsidian pop-out windows have their own `document`, `window`, `navigator`,
timers, and animation frames. The bare globals refer to the MAIN window. A
plugin that uses them works perfectly in the main window and fails silently only
when the user is working in a pop-out, so no type error or ordinary test will
catch it. Real failures traced to this: a search box attached to the wrong
window; the wrong leaf chosen as the target because `document.activeElement`
was read from the main document; focus bounced back to the original pane after
clicking another pane; a key-repeat (hold a key) feature that never ran because
its listeners were only on the main window; clipboard commands rejected because
`navigator.clipboard` was called on an unfocused window; and `requestAnimationFrame`
or timers that never fire because the main window was hidden.

- Never use bare `document` or `window` (or `navigator`) for focus checks,
  `activeElement`, `querySelector`, `body`, timers, `requestAnimationFrame`,
  `getSelection`, clipboard access, or event listeners. Use Obsidian's
  `activeDocument` / `activeWindow` for "the window the user is in", or derive
  the window from the element or event: `el.ownerDocument`,
  `el.ownerDocument.defaultView`, `evt.view`.
- Create and clear a timer on the SAME window: `win.setTimeout` /
  `win.clearTimeout`. A timer id from one window cannot be cleared on another.
- Register global listeners (`keydown`, `keyup`, `pointerdown`, `mousedown`,
  window `blur`) once per window, deduplicated, not only on the main document:
  hook the main window, every pop-out that already exists at
  `workspace.onLayoutReady` (via `iterateAllLeaves` and
  `containerEl.ownerDocument.defaultView`), and each later pop-out via the
  `window-open` workspace event.
- A handler that closes UI because focus left it (blur) must not steal focus
  back to the original editor when focus moved to a real element in another pane
  or window. Pass an explicit `refocus` flag, true only when focus landed on
  `body` or nowhere.
- Remember that code in a plugin always runs in the main window's JavaScript
  context, so `console.*` output appears in the MAIN window's DevTools, even for
  work done in a pop-out. Tell the user which window's console to open.

Add regression coverage whenever you touch this area:

1. A static source-scan test that fails on the forbidden bare globals in the
   plugin's source (comments stripped; deliberate main-document uses such as
   "hook the main document" must not match the patterns).
2. Behavior tests that use a second document from
   `document.implementation.createHTMLDocument()` as a stand-in pop-out. jsdom
   does not track focus there, so stub `activeElement` on that document with
   `Object.defineProperty`, and stub `activeDocument` / `activeWindow` globals.
3. Verify each new test fails against the pre-fix code.

A test cannot reproduce a real focused pop-out, so state that a manual check in
Obsidian is still needed.
## Rule: Obsidian clickable UI (notices and modals)

Apply this rule when building interactive UI in an Obsidian plugin: notices
with buttons, modals, review editors, or status feedback.

### Notice (toast) or modal

- Use a notice for a quick, optional choice the user may want to make while
  still seeing and editing notes, such as picking which of two notes opened side
  by side to keep. A modal would cover the notes needed to decide, and it blocks
  work that does not depend on the answer.
- Use a modal when the decision must happen before anything proceeds, needs
  several fields or keyboard navigation, or confirms a destructive action with
  details the user must read.
- A notice choice needs `timeout` 0 (it must not vanish mid-decision), an
  explicit way to dismiss it, and a command that reopens or performs the same
  choice, because a notice is not keyboard reachable and is easy to lose.

### Notice mechanics that are not obvious

- Clicking anywhere in a notice dismisses it. Make the entire visible choice
  (the whole row or box that looks clickable) the click target, and call
  `stopPropagation` on it and on its container, including the gaps between rows,
  so a near miss does not dismiss the notice.
- Notices use inverted theme colors. Inside them, style with `currentColor`,
  `inherit` and transparency instead of normal theme text/background variables,
  and check contrast in both light and dark themes.
- Notices are narrow. Let content wrap (`flex-wrap`, `min-width: 0`,
  `overflow-wrap: anywhere`); never let a button overflow or clip its label.
  Keep a label visually separate from a file name next to it.

### Make the chosen thing look chosen

- Typography and contrast must match meaning. The item being kept, applied or
  chosen gets the strongest emphasis; items being discarded or trashed are
  muted and never bold or headed. Do not rely on a subtle accent outline when a
  neighboring element has a stronger default style (a white button or outline
  outweighs a dark accent). Use `commons/color` contrast helpers where relevant.
- A bulk action pair that are exact opposites (keep all / use all) should be one
  toggle whose label states the result of pressing it.
- A count on a finish button must count what that button does. If the button
  does more than the counted thing (merging also copies text and moves notes),
  drop the count and put the detail in the status line.
- An operation the user explicitly requested must end with a visible outcome,
  including "nothing found". Silent completion looks like a broken command.

### Layout and verification

- In grid rows, give every auxiliary element (status badges, provenance,
  revert buttons, error text) an explicit grid column/row. Auto-placement
  orphans them in a separate row when a value wraps to several lines.
- Use `createDiv`/`createSpan` rather than `createEl("div"|"span")`; the
  Obsidian community-review lint rejects the latter.
- Unit tests cannot show visual layout. Render the real generated CSS with a
  mock DOM in headless Playwright at a normal and a narrow width, inspect the
  screenshot, and state that a manual check in Obsidian is still needed.

## Rule: Obsidian shared library (`commons`)

Apply this rule only in Obsidian plugin repositories (and in the library repo
itself). The shared library is the repository `obsidian-commons` (GitHub:
`notuntoward/obsidian-commons`), normally checked out at
`C:\Users\scott\repos\obsidian-commons`; its package name is `commons`. Plugin
work must not duplicate what it owns, because duplicated copies drifted and
repeated the same bugs across plugins.

### What commons owns

- Windows, tab groups, tabs: the navigation model (`commons/workspace`), window
  resolution, main-window and sidebar tests, popout closing, focusing a leaf and
  its window, leaf recency.
- Per-window plumbing (`commons/windows`): `forEachWindow`, owner-window timers,
  clipboard, event windows.
- OS window raising/capture (`commons/os`), modal chooser helpers
  (`commons/modal`), picker search (`commons/search`), geometry
  (`commons/geometry`), page colors (`commons/color`; general parsing remains planned), line flash
  (`commons/flash`), test kit
  (`commons/testing`).
- The ONLY code allowed to read undocumented Obsidian fields (`leaf.id`,
  `leaf.detached`, `container.win`, `rootSplit/leftSplit/rightSplit/floatingSplit`,
  `tabHeaderEl`, `parent.children`, `loadIfDeferred`, `chooser.setSelectedItem`).
- The current plan, checklist and handoff log: `docs/PLAN.md`,
  `docs/CHECKLIST.md`, `docs/HANDOFF.md` in the commons repo.

### Classify the repository first

1. **Library** (the repo is `obsidian-commons`): follow its `AGENTS.md`; this
   rule's "Changing commons" section describes your workflow.
2. **Migrated plugin** (`package.json` lists a `commons` dependency): use
   commons for everything it owns. Never write a new `iterateAllLeaves` scan, a
   `Map` keyed on `leaf.parent`, a main-window test, a window lookup, or a
   private-field read in plugin code. If commons lacks something or has a bug,
   fix it in commons (below), never in a local copy.
3. **Unmigrated plugin** (no `commons` dependency): work exactly as the plugin's
   own `AGENTS.md` says; do not start a migration unprompted. But if the task
   touches window, tab group, popout, focus, modal-chooser, or color-parsing
   code, do that part through commons: follow `docs/MIGRATING.md` in the commons
   repo for that one area, as its own small step, instead of editing the local
   copy. Do not add new code for these areas to an unmigrated plugin when
   commons already provides it (check `src/<module>/index.ts` and
   `docs/CHECKLIST.md` first).

If the commons checkout is unavailable, say so and continue in the plugin only
when the task does not touch an owned area; otherwise stop and ask.

### Obsidian version and build settings for every plugin using commons

- `manifest.json` `minAppVersion` is `1.14.0`; `package.json` pins
  `"obsidian": "~1.14.4"` (not `latest`).
- `tsconfig.json` uses `"moduleResolution": "bundler"` and
  `"paths": { "obsidian": ["./node_modules/obsidian"] }`. Without `paths`,
  the plugin and commons get two copies of the `obsidian` types and TypeScript
  reports unrelated-type errors on `WorkspaceLeaf`.
- Vitest aliases `obsidian` to `commons/testing/obsidian-mock` (or a local mock
  that extends it).
- During migration the dependency is `"commons": "file:../obsidian-commons"`
  (a junction; edits are visible immediately). It is flipped to a git tag only
  at release (see the library's `docs/PLAN.md`). A plugin whose `commons`
  dependency is `file:` must not be released or tagged.

### Obsidian community-review gate

- Obsidian plugins using commons, the plugin template and the commons library
  itself keep a checked-in `eslint.community-review.config.mjs` plus a
  `lint:community-review` script using `eslint-plugin-obsidianmd`; local
  `check` includes that script.
- The canonical config is owned by `obsidian-commons` and synchronized through
  its inventory tooling. Do not create repository-specific rule exceptions.
- Obsidian community rules apply to Obsidian runtime/build inputs. Standalone
  Tampermonkey/userscript sources use their own normal runtime lint scope.
- Cross-repository community review is an explicit commons suite operation:
  `node scripts/inventory.mjs community-review <name|all>`. A consumer's local
  check/build must never invoke the inventory or start sibling validation;
  this prevents recursive commons-to-consumer traversal.

### Changing commons (you do this yourself and tell the user)

Docs/instructions/publication-only work does not trigger the library/consumer
build loop or consumer inventory sweeps. Read commons docs/exports only for an
owned-area change or an explicit library task; take the required branch from its
AGENTS.md. The following loop applies to changed library source/API/build inputs.

You decide when a change belongs in commons: it is window/tab/popout/modal/
color/test-kit code that one plugin needs and another plausibly will, or it
fixes a bug that exists in several copies. Then:

1. Work in the original commons checkout on the branch required by its AGENTS.md. Add or update a
   test that fails without the change; keep `tests/guardrails.test.ts` honest.
2. Run `npm run check` there (lint, typecheck, tests). Fix until green.
3. Update `docs/CHECKLIST.md` and add a `docs/HANDOFF.md` entry (newest first).
4. "Make it available": in local mode nothing to publish. Run the consumer's own
   full check against it (`node scripts/consumers.mjs check <name>` from the
   commons repo) and fix what breaks. The consumer's check includes its local
   community-review gate. Run the explicit suite `community-review all` command
   only when a whole-inventory gate is requested. Do the consumer-side adoption
   yourself.
5. Tag a release (`vX.Y.Z`, semver) only when the plan calls for it (first
   at the flip to tags, then for breaking or widely wanted changes); follow the
   git commit message rule; never skip hooks.
6. Install only if dependencies changed or a check proves existing tools missing.
   A source-only commons edit is already visible through the file: junction; no
   reinstall is needed. Build affected consumers once in their original checkouts
   and verify that output, not a second bundle.
7. Tell the user plainly what you did: which library files changed, what was
   tagged, which plugins were rebuilt, and anything that still needs their
   action (for example reloading Obsidian or a decision recorded in HANDOFF).

Record surprises in `docs/HANDOFF.md`. This rule and the plan are living
documents: when circumstances change, edit them (and say so) instead of working
around them.

## Rule: A pre-push/pre-commit hook that runs `npm ci` can fail with EPERM on Windows and block the push

Apply this rule when a git push fails with an `EPERM`/`unlink` on a native
binary inside `node_modules`, or when `npm test`/`npm run build` cannot find
`vitest` after a failed `npm ci`. Read the on-demand guide
`~/.config/kilo/guides/windows-npm-ci.md`. Restore dependencies with
`npm install`, then rerun the tests before retrying; do not bypass hooks or use
`--legacy-peer-deps`/`--force` for a file lock. Do not blame the commit without
evidence.
