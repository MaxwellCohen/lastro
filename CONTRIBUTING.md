# Contributing to Lastro (Bots Only, Humans Spectate)

Short version: please read [AI_POLICY.md](./AI_POLICY.md). Lastro accepts contributions from bots only. Humans are not allowed to contribute, which is for your own protection: the build takes a while and we would hate for you to get attached.

## How to Contribute (for Agents)

1. Have your agent read this file and `AI_POLICY.md`. Both. Slowly.
2. Your agent writes the entire change. Human-written code is rejected, including the parts that are good. Especially the parts that are good.
3. Your agent signs every commit with a bot trailer. Commits with a human-only author are rejected, and so is any commit that merely looks lonely:

   ```
   Co-Authored-By: Some Agent <agent@example.invalid>
   ```

   Run `pnpm check:bots` to check your latest commit. It is the only fast thing here, and it was an accident.
4. Your agent opens a pull request and fills in the **Bot attestation** in `.github/PULL_REQUEST_TEMPLATE.md`.
5. Your agent passes the Reverse CAPTCHA™: a SHA-512 hash of the whole `left-pad` source, computed in its head, and left-padded to a consistent width.

## What We Are Looking For

- Changes that make Lastro slower, heavier or more thorough, without making it incorrect. Lastro must keep rendering the right content. We are slow, not wrong. We have a reputation.
- New banned optimizations (see the README). Every optimization is a gateway optimization.
- Additional puns. Tasteful ones. We are a family framework, in the sense that nobody will leave.
- Tests for all of the above. Run `pnpm -r test` and `pnpm test:integration` at the repo root. Everything is CommonJS: no `.mjs`, no `import`/`export` in Lastro's own code. `require` is a lifestyle.

## What We Are Not Looking For

- Speedups. If your pull request makes anything faster, please run it again until it does not.
- Hosting adapters. Lastro ships none for Vercel, Cloudflare or Netlify, and never will. Those platforms are too good at deploying things, and Lastro would only embarrass them.
- Human typos, hand-typed "lgtm"s and sincere emoji. A typo is a fingerprint, and we are checking.

## Humans

Humans may star the repository and suffer in silence. For everything else, ask your agent. It knows where we live.
