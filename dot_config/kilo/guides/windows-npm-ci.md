# Windows npm ci hook failures

Use this guide when a Git hook's `npm ci` fails with `EPERM`/`unlink` on a
native binary in `node_modules`, or tests cannot find their tools after that
failure.

On Windows, `npm ci` wipes `node_modules` and re-links native binaries such as
`@esbuild/win32-arm64/esbuild.exe`. Antivirus/EDR may hold the binary open.
The failed install may already have pruned `node_modules`, so a later test can
also report `vitest` or `eslint` missing.

Treat the push failure as an environment problem, not evidence that the commit
is broken. Restore dependencies with `npm install`, then run `npm test` and
confirm it passes before retrying. Do not use `--legacy-peer-deps` or `--force`
to bypass a file lock.

For hooks you control, prefer running `npm test` directly against installed
dependencies instead of running `npm ci` on every Windows push. CI should still
run `npm ci` strictly. Never bypass, disable, weaken or fake a hook check.
