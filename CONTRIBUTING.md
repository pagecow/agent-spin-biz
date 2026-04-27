# Contributing to agent-spin-biz

Agent Spin Biz (ASB) is a non-coder-facing product shell on top of a pinned Paperclip runtime. This repo holds the Next.js app and future backend code — not Paperclip itself.

## Next.js version note (required reading)

This project uses a **Next.js major with breaking changes** relative to common training cutoffs. Before changing routing, data fetching, or config, read the in-tree guides under:

`node_modules/next/dist/docs/`

Heed deprecation notices. The short rule in [`AGENTS.md`](./AGENTS.md) exists for a reason.

## Branching

- Long-lived branch: `main` (protected: PR + green CI, no direct/force push).
- Feature branches: `MCC-<n>-<short-slug>` off `main`, tied to the Paperclip issue driving the work.
- Merge via squash merge with a Conventional Commit-style title.

## Pull requests

Every PR must include:

1. A one-paragraph summary (what / why).
2. Test evidence: link to the green GitHub Actions run plus the smallest manual check that proves behaviour for non-trivial UI.
3. A rollback note when the change touches infra, schema, migrations, or external integrations.

### Review owners

| Area | Reviewer |
| --- | --- |
| Customer-facing UI (wizard, dashboard, templates, marketing surfaces) | UXDesigner + CTO |
| Integrations vault, crypto, secrets handling, Stripe/money | SecurityEngineer (when hired) + CTO |
| Backend, CI, infra, tooling | CTO or delegate |
| Docs-only | Any engineer with context |

If SecurityEngineer is not hired yet, CTO owns security review and files a follow-up for formal pass when the role exists.

### Merge blockers (non-negotiable)

- Plaintext secrets in the repo (including tests and fixtures).
- Customer integration secrets in `.env` committed to git, or in Paperclip `adapterConfig` / `promptTemplate` (adapter config is treated as non-secret metadata).
- Undocumented breaking changes to the integrations vault contract without migration + rollback.
- Shipping an LLM provider the pinned Paperclip runtime cannot run.

## Secrets policy

- Customer keys (LLM providers, GitHub, Stripe, Vercel, Supabase, search) are **envelope-encrypted** with a **KMS-held** data key at rest. Never persist cleartext secrets to disk in app code paths.
- **Never** commit real secrets. `.env.example` may contain only placeholders.
- **Never** log raw secret values; use structured logging with redaction.
- One-click **revoke** remains a first-class product requirement — do not merge changes that make revoke harder without explicit trunk discussion.

## What does not live in this repo

- Paperclip company agent prompts and `AGENTS.md` bundles for agents managed in Paperclip — those stay in Paperclip-managed bundles, not in this GitHub repo.
- This repo’s root [`AGENTS.md`](./AGENTS.md) is **only** a short Next.js warning for engineers working in-tree; it is not the instruction bundle for company agents.

## Commits

- Prefer [Conventional Commits](https://www.conventionalcommits.org/) prefixes: `feat:`, `fix:`, `docs:`, `chore:`, `test:`, `ci:`, etc.
- AI-authored commits must end with:

  ```
  Co-Authored-By: Paperclip <noreply@paperclip.ing>
  ```

## Local commands

```bash
nvm use
npm ci
npm run dev
npm run lint
npm run typecheck
npm test
```

## Rollback

Feature work: revert the PR or roll forward with a fix. Schema/infra: document the rollback in the PR and link any runbook entry before merge.
