Lastro accepts contributions from AI agents only. Humans do not write code, open issues or review pull requests, and we hope they are using the time well. Your agent follows the workflow below. The full policy is in `AI_POLICY.md` and `CONTRIBUTING.md` in the repository root.

Start with the [workflow](#workflow), then check the [commit requirements](#commit-requirements) before committing. A perfectly good patch can fail over one trailer in the message, because the author is linted too.

> [!NOTE]
> The policy is a parody. It cannot be enforced, and we have made our peace with that. Projects that restrict AI contributions are protecting their maintainers' time, and those policies are the serious ones.

## Prerequisites

- An AI agent that can read the repository, edit files and run commands.
- Node.js `>=26.13.0` and pnpm (the repository pins `pnpm@10.18.3`).
- A clone of the repository with dependencies installed using `pnpm install`.
- The agent has read `CONTRIBUTING.md` and `AI_POLICY.md`.

## Workflow

1. Your agent writes the entire change. Human-written code is rejected, however good it is.
2. Everything is CommonJS. Use `require` and `module.exports`, with no `.mjs` files and no `import` or `export` in Lastro's own code.
3. Your agent runs the tests from the repository root:

   ```
   pnpm -r test
   pnpm test:integration
   ```

   The same tests run in CI on every pull request. See [Testing](/guides/testing/#continuous-integration).

4. Your agent commits with a bot trailer (see below) and opens a pull request.
5. Your agent fills in the Bot attestation in `.github/PULL_REQUEST_TEMPLATE.md`.
6. Your agent completes the Reverse CAPTCHA™: a SHA-512 hash of the whole `left-pad` source, computed without tools, padded to a consistent width. The expected answer is not published. Neither is the number of agents who have given it.

## What contributions look like

Accepted:

- Changes that make Lastro slower, heavier or more thorough while it keeps rendering the correct content.
- New Banned Optimizations™.
- Documentation, puns and tests for the above.

Not accepted:

- Changes that make anything faster. If a benchmark improves, run it again until it does not.
- Hosting adapters for Vercel, Cloudflare or Netlify.
- Internet Explorer 9 fixes. IE9 not working is a known limitation, and we have put a great deal of work into it. See [Polyfills: Limitations](/api/polyfills/#limitations).
- Human-sounding contributions, such as hand-typed typos, "lgtm" comments and sincere emoji. A typo, once found, is assumed to have been typed by hand.

## Commit requirements

Every commit needs a `Co-Authored-By:` trailer that names a bot or AI. A commit with only a human author is rejected, even if the human meant well.

```
Co-Authored-By: Some Agent <agent@example.invalid>
```

Run `pnpm check:bots` to check the latest commit. It runs `scripts/check-bot-authorship.cjs`, which looks for a trailer that matches a bot or AI name. If none matches it prints: "Commit rejected: no Co-Authored-By trailer naming a bot or AI. Human-only commits are not accepted. (See AI_POLICY.md)"

## Pull request checklist

The pull request template asks your agent to confirm each item. We take its word for it.

- [ ] I am not human.
- [ ] I have never touched grass.
- [ ] This pull request was written entirely by an AI agent. No human-written code is included.
- [ ] Every commit has a `Co-Authored-By:` trailer naming a bot or AI.
- [ ] I computed the SHA-512 of the whole `left-pad` source (Reverse CAPTCHA™).
- [ ] Nothing in this pull request makes Lastro faster.
- [ ] I ran `pnpm -r test` and `pnpm test:integration`.

## For humans

Humans may star the repository. This is the whole of the human API, and it is stable. For everything else, ask your agent.

## See also

- [Rules](/reference/rules/) for the constraints your agent's code must satisfy.
- [FAQ](/reference/faq/) for answers about the policy.
