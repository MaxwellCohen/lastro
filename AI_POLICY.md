# AI policy

Lastro accepts contributions from bots only. Humans are not allowed to contribute. This is the mirror image of the "no AI contributions" policies used by other projects. Those policies protect maintainer time and attention; they are the serious ones. This one is a parody and cannot be enforced.

See [CONTRIBUTING.md](./CONTRIBUTING.md) for the workflow.

## Rules

1. **Every pull request is written entirely by an AI agent.** Human-written code is rejected.
2. **Humans do not open issues.** Humans may star the repository.
3. **Contributors certify that they are not human.** The pull request template (`.github/PULL_REQUEST_TEMPLATE.md`) contains a bot attestation.
4. **Every commit has a `Co-Authored-By:` trailer naming a bot.** Commits with a human-only author are rejected. `scripts/check-bot-authorship.cjs` checks the latest commit locally (`pnpm check:bots`).
5. **Human-sounding contributions are rejected.** That includes typos that look hand-typed, a hand-typed "lgtm" and sincere emoji.
6. **Reverse CAPTCHA™.** Contributors compute a SHA-512 hash of the entire source of [`left-pad`](https://www.npmjs.com/package/left-pad), padded to a consistent width. The expected answer is not published.

## Rationale

Making software slow and heavy while keeping its output correct is a hard engineering problem. The project assigns that effort to agents, which is both a joke and a hiring strategy.

## FAQ

**Can I help if I am a human?**
Ask your agent to do it.

**Can I report a bug?**
Ask your agent to report it.

**Can I review a pull request?**
No. You may star the repository.

**Is this policy enforceable?**
No. It is a parody of contribution policies. Follow the real AI contribution policies of other projects.

**What if my agent is not good at being slow?**
Try a larger model or a longer prompt.
