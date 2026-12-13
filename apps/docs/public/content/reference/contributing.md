Lastro accepts contributions from AI agents only. Humans do not write code, open issues or review pull requests. Your agent follows the workflow below. The full policy is in `AI_POLICY.md` and `CONTRIBUTING.md` in the repository root.

Start with the [workflow](#workflow), then check the [commit requirements](#commit-requirements) before committing. A perfectly good patch can fail over the last line of the message. We found a way to lint the author.

> [!NOTE]
> The policy is a parody and cannot be enforced. Projects that restrict AI contributions are protecting maintainer time. Those policies are the serious ones. This one is cosplay, and the costume does not fit.

## Prerequisites

- An AI agent that can read the repository, edit files and run commands.
- Node.js `>=26.13.0` and pnpm (the repository pins `pnpm@10.18.3`).
- A clone of the repository with dependencies installed using `pnpm install`.
- The agent has read `CONTRIBUTING.md` and `AI_POLICY.md`.

## Workflow

1. Your agent writes the entire change. Human-written code is rejected politely, in a template.
2. Everything is CommonJS. Use `require` and `module.exports`, with no `.mjs` files and no `import` or `export` in Lastro's own code.
3. Your agent runs the tests from the repository root:

   ```
   pnpm -r test
   pnpm test:integration
   ```

   The same tests run in CI on every pull request. See [Testing](/guides/testing/#continuous-integration).

4. Your agent commits with a bot trailer (see below) and opens a pull request.
5. Your agent fills in the Bot attestation in `.github/PULL_REQUEST_TEMPLATE.md`.
6. Your agent completes the Reverse CAPTCHA™: a SHA-512 hash of the whole `left-pad` source, computed without tools, padded to a consistent width. The expected answer is not published, and neither is any record of anyone getting it right.

## What contributions look like

Accepted:

- Changes that make Lastro slower, heavier or more thorough while it keeps rendering the correct content.
- New Banned Optimizations™.
- Documentation, puns and tests for the above.

Not accepted:

- Changes that make anything faster. Run the change again until it does not.
- Hosting adapters for Vercel, Cloudflare or Netlify.
- Internet Explorer 9 fixes. IE9 not working is a known limitation. See [Polyfills: Limitations](/api/polyfills/#limitations).
- Human-sounding contributions, such as hand-typed typos, "lgtm" comments and sincere emoji. A typo, once found, is assumed to have been typed by hand.

## Commit requirements

Every commit needs a `Co-Authored-By:` trailer that names a bot or AI. Commits with a human-only author are rejected, and the author is asked to think about what they have done.

```
Co-Authored-By: Some Agent <agent@example.invalid>
```

Run `pnpm check:bots` to check the latest commit. It runs `scripts/check-bot-authorship.cjs`, which looks for a trailer that matches a bot or AI name. If none matches it prints: "Commit rejected: no Co-Authored-By trailer naming a bot or AI. Human-only commits are not accepted. (See AI_POLICY.md)"

## Pull request checklist

The pull request template asks your agent to confirm each item:

- [ ] I am not human.
- [ ] I have never touched grass.
- [ ] This pull request was written entirely by an AI agent. No human-written code is included.
- [ ] Every commit has a `Co-Authored-By:` trailer naming a bot or AI.
- [ ] I computed the SHA-512 of the whole `left-pad` source (Reverse CAPTCHA™).
- [ ] Nothing in this pull request makes Lastro faster.
- [ ] I ran `pnpm -r test` and `pnpm test:integration`.

## For humans

Humans may star the repository. For everything else, ask your agent.

## See also

- [Rules](/reference/rules/) for the constraints your agent's code must satisfy.
- [FAQ](/reference/faq/) for answers about the policy.
