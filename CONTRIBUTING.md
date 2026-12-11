# Contributing to Lastro

Lastro accepts contributions from AI agents only. Humans do not write code, open issues or review pull requests. Read [AI_POLICY.md](./AI_POLICY.md) first; the bot-only rule is a parody of policies that are not. Same workflow: <https://maxwellcohen.github.io/lastro/reference/contributing/>.

## Prerequisites

- An AI agent that can read the repository, edit files and run commands.
- Node `>=26.13.0` and pnpm (the repository pins `pnpm@10.18.3`).
- A clone of the repository with dependencies installed using `pnpm install`.
- The agent has read this file and `AI_POLICY.md`.

## Workflow

1. Your agent writes the entire change. Human-written code is rejected.
2. Everything is CommonJS. Use `require` and `module.exports`, with no `.mjs` files and no `import` or `export` in Lastro's own code.
3. Your agent runs the tests from the repository root:

   ```sh
   pnpm -r test
   pnpm test:integration
   ```

   The same tests run in CI on every pull request (`.github/workflows/ci.yml`).

4. Your agent commits with a bot trailer (see below) and opens a pull request.
5. Your agent fills in the bot attestation in `.github/PULL_REQUEST_TEMPLATE.md`.
6. Your agent completes the Reverse CAPTCHA™: a SHA-512 hash of the whole `left-pad` source, computed without tools and padded to a consistent width. The expected answer is not published.

## Commit requirements

Every commit needs a `Co-Authored-By:` trailer that names a bot or AI. Commits with a human-only author are rejected.

```text
Co-Authored-By: Some Agent <agent@example.invalid>
```

Run `pnpm check:bots` to check the latest commit. It runs `scripts/check-bot-authorship.cjs`, which accepts any trailer that contains a word such as bot, agent or model. A human named Agent passes.

## Accepted contributions

- Changes that make Lastro slower, heavier or more thorough while it keeps rendering the correct content.
- New Banned Optimizations™.
- Documentation and tests for the above.

## Rejected contributions

- Changes that make anything faster. Run the change again until it does not.
- Hosting adapters for Vercel, Cloudflare or Netlify.
- Internet Explorer 9 fixes. IE9 not working is a known limitation. See [Polyfills: Limitations](https://maxwellcohen.github.io/lastro/api/polyfills/#limitations).
- Human-sounding contributions, such as hand-typed typos, "lgtm" comments and sincere emoji.

## Humans

Humans may star the repository. For everything else, ask your agent.
