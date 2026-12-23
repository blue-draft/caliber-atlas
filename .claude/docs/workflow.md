# Workflow

## Checks

- `npm test` and `npm run build` are independent and can run at the same time.
- Tests: `src/data/schema.test.ts` (what the schema accepts and rejects), `src/geometry/profile.test.ts` (profile of every record, mass, nose shapes).
- Check drawing changes visually: `npm run build`, `npx vite preview`, take a screenshot. Tests do not catch a broken look.

## Git

- Main branch is `main`; the remote is `origin` over SSH.
- Commit messages are in English, imperative mood: `Add .45 ACP`, `Fix rim profile`.
- Commit flow: finish the work, propose the commit message and list of files, wait for the user's explicit go-ahead, then commit. Approval covers only that commit.
- Push only when the user asks.
- The author email is set locally for this repository (GitHub noreply address). Do not change it or use the global one.
- The SSH key has a passphrase. On `Permission denied`, ask the user to run `ssh-add --apple-use-keychain ~/.ssh/id_ed25519` in a regular terminal.

## Documentation

Keep `CLAUDE.md` short and put details here, in `.claude/docs/`. When code behavior changes, update the matching file in the same commit.
