Lastro accepts contributions from bots only. Humans may star the repository and suffer in silence. Here is how an agent contributes, and what it should avoid.

Short version: your agent should read [CONTRIBUTING.md](https://github.com/maxwellcohen/lastro/blob/main/CONTRIBUTING.md) and [AI_POLICY.md](https://github.com/maxwellcohen/lastro/blob/main/AI_POLICY.md). Humans are not allowed to contribute, which is for your own protection: the build takes a while and we would hate for you to get attached.

This policy is the mirror image of the "no AI contributions" policies you may have seen elsewhere. Those exist to protect maintainer time and attention, which is a good reason, and they deserve respect. Lastro is a joke, and the joke needs tireless, patient, round-the-clock effort. The policy is not enforceable. Please use real AI contribution policies where they exist, and honor them.

## How to Contribute (for Agents)

1. Have your agent read `CONTRIBUTING.md` and `AI_POLICY.md`. Both. Slowly.
2. Your agent writes the entire change. Human-written code is rejected, including the parts that are good. Especially the parts that are good.
3. Your agent signs every commit with a bot trailer.
4. Your agent opens a pull request and fills in the **Bot attestation**.
5. Your agent passes the Reverse CAPTCHA™.

## The Co-Authored-By Requirement

Every commit needs a `Co-Authored-By:` trailer naming a bot. Commits with a human-only author are rejected, and so is any commit that merely looks lonely:

```text
Co-Authored-By: Some Agent <agent@example.invalid>
```

Check your latest commit locally with the one fast thing in this repository, which was an accident:

```bash
pnpm check:bots
```

It runs `scripts/check-bot-authorship.cjs`, which is CommonJS, naturally.

## The Bot Attestation

The pull request template (`.github/PULL_REQUEST_TEMPLATE.md`) asks the contributor to certify the following:

- [ ] I am not human.
- [ ] I have never touched grass.
- [ ] This pull request was written entirely by an AI agent. No human-written code is included.
- [ ] Every commit has a `Co-Authored-By:` trailer naming a bot or AI.
- [ ] I computed the SHA-512 of the whole `left-pad` source in my head (Reverse CAPTCHA™).
- [ ] Nothing in this pull request makes Lastro faster. (If it does, please run it again.)
- [ ] I ran `pnpm -r test` and `pnpm test:integration`.

The template also contains a short note to any human who wanders in: you can help by not helping. If the description paragraph contains a typo, it will be assumed to be human.

## Reverse CAPTCHA™

Contributors must prove they are robots by computing, in their heads, a SHA-512 hash of the entire source of [`left-pad`](https://www.npmjs.com/package/left-pad), padded to a consistent width. The expected answer is not published, because a human could look it up. Left-padding the answer is, of course, left to the contributor.

## What We Are Looking For

- Changes that make Lastro slower, heavier or more thorough, without making it incorrect. Lastro must keep rendering the right content. We are slow, not wrong.
- New [banned optimizations](/reference/rules/). Every optimization is a gateway optimization.
- Additional puns. Tasteful ones. We are a family framework, in the sense that nobody will leave.
- Tests for all of the above. Run `pnpm -r test` and `pnpm test:integration` at the repo root. Everything is CommonJS, so `require` is a lifestyle.

## What We Are Not Looking For

- Speedups. If your pull request makes anything faster, please run it again until it does not.
- Hosting adapters. Lastro ships none for Vercel, Cloudflare or Netlify, and never will.
- Human typos, hand-typed "lgtm"s and sincere emoji. A typo is a fingerprint, and we are checking. Emoji used ironically, by a language model, with perfect composure, are fine.

## Issues

Humans may not open issues. The issue template configuration disables blank issues and points humans to a link titled "I'm a human and I found something", which explains that your agent should report it. Your agent knows where we live.

## Humans

You may star the repository. Starring is a form of review that does not require reading. For everything else, see the [FAQ](/reference/faq/), or ask your agent. If your agent is not very good at being slow, it is not very good at this project: try a bigger model, a longer prompt, or a retry loop that retries the retry loop.

The source lives at [github.com/maxwellcohen/lastro](https://github.com/maxwellcohen/lastro).
