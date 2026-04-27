# agent-spin-biz

**Agent Spin Biz (ASB)** — a non-coder convenience layer on top of [Paperclip](https://paperclip.ing): customers bring their own LLM keys (capped to what the **pinned** Paperclip runtime supports), connect GitHub / Stripe / Vercel / Supabase / search, pick a template, and ship a real business.

This repository is the **Next.js application** (and future control-plane code). It is **not** the Paperclip runtime. Treat upstream Paperclip changes as adversarial input: **pin, test, gate** — never auto-float customer businesses to a new Paperclip version.

## Engineering

- **Contributing, review owners, secrets policy:** see [CONTRIBUTING.md](./CONTRIBUTING.md).
- **Next.js:** this stack may differ from older Next.js; read `node_modules/next/dist/docs/` before substantive changes (see also [AGENTS.md](./AGENTS.md)).
- **CI:** GitHub Actions workflow [`.github/workflows/ci.yml`](./.github/workflows/ci.yml) runs `lint`, `typecheck`, and a placeholder `node:test` suite on every PR to `main`.

## Local development

```bash
nvm use
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Paperclip execution workspace

In Paperclip, the **Agent Spin Biz** company project’s primary workspace points at this repo’s working copy on the board host (`~/Documents/paperclip/agent-spin-biz`). The engineering trunk issue **MCC-4** is linked to that project so child engineering issues inherit workspace context via `parentId`.

## Original create-next-app blurb

This project was bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app). Default template docs below are kept for quick reference.

---

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

### Getting started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you save the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

### Learn more

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

### Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
