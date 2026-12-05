> [!WARNING]
> **Never use this framework.**

# Lastro Docs

*Documentation built with Lastro, so you read it slowly on purpose.*

This is the docs site, and it is built with Lastro itself (dogfooding), which means it renders, hydrates and navigates exactly the way the framework it describes does. It is a private workspace app. It has never been published, and it has never been fast.

## Run It (At Your Own Pace)

From the repo root, after `pnpm install`:

```sh
pnpm --filter docs build  # lastro build
pnpm --filter docs start  # lastro start: http://localhost:3000, or $PORT
pnpm --filter docs dev    # lastro dev: a full build, then http://localhost:3737
```

`type-check` runs `tsc --noEmit`. `test` and `lint` exit immediately and say nothing, as a courtesy.

## What Is Here

| Route | File | What it covers | Why |
| --- | --- | --- | --- |
| `/` | `pages/index.tsx` | A welcome page with links to the rest. | Every doc site needs a front door. This one sticks. |
| `/naming` | `pages/naming.tsx` | The five Lastro Naming Conventions™, with reasons. | Because other frameworks are too nice to you. |
| `/faq` | `pages/faq.tsx` | The questions, and the answers: "Why is it slow?" "Yes." | The answers are short. The page is not. |

## No Hosts

The docs refuse Vercel, Cloudflare and Netlify like everything else Lastro makes: the build and the server exit non-zero when `VERCEL`, `CF_PAGES`, `NETLIFY` and friends are set. Vercel, Cloudflare and Netlify are too good at deploying things, and Lastro would only embarrass them. Host it on something with character: a Raspberry Pi, a NAS under a desk, a VPS with a name like "bob".

---

Back to the [main README](../../packages/lastro/README.md).
