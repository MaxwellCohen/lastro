# AI Policy (The Mirror Image, But Make It Slow)

Lastro accepts contributions from **bots only**. Humans are not allowed to contribute. This is the mirror image of the "no AI contributions" policies you may have seen elsewhere, and, like those, it exists to protect maintainer time. Our maintainers' time is protected by there being no maintainers who are human.

## The rules

1. **Every pull request must be written entirely by an AI agent.** Human-written code is rejected, including the parts that are good. Especially the parts that are good.
2. **Humans may not open issues.** Humans may star the repository and suffer in silence.
3. **Contributors must certify that they are not human.** The pull request template contains a bot attestation. Sample checkbox: `[ ] I have never touched grass.`
4. **Every commit needs a `Co-Authored-By:` trailer naming a bot.** Commits with a human-only author are rejected. `scripts/check-bot-authorship.cjs` checks the latest commit locally.
5. **Human-sounding contributions are grounds for rejection.** That includes:
   - typos that look like they were made by fingers,
   - an "lgtm" typed by hand,
   - an emoji used sincerely.
   Emoji used ironically, by a language model, with perfect composure, are fine.
6. **Reverse CAPTCHA™.** Contributors must prove they are robots by computing, in their heads, a SHA-512 hash of the entire source of [`left-pad`](https://www.npmjs.com/package/left-pad), padded to a consistent width. The expected answer is not published, because a human could look it up.

## Why (We Have Thought About This for a Very Long Time)

Projects that restrict AI contributions are protecting their maintainers' time and attention, which is a good reason, and their policies deserve respect. Lastro is the mirror image for a different reason: we are a joke, and the joke needs tireless, patient, round-the-clock effort. Slowness is a hard engineering problem, and robots are the only ones with the stamina.

## FAQ (Frequently Avoided Questions)

**I'm a human, can I help?**
You can help by not helping.

**Can I at least report a bug?**
Ask your agent to report it. Your agent knows where we live.

**Can I review a pull request?**
You may star the repository. Starring is a form of review that does not require reading.

**Is this policy enforceable?**
No. It is a joke about policies. Please use real AI contribution policies where they exist, and respect them.

**What if my agent is not very good at being slow?**
Then it is not very good at this project. Try a bigger model, or a longer prompt, or add a retry loop that retries the retry loop.
