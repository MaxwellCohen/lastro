# Register card: Lastro (deadpan parody)

Based on `tone-forge/registers/deadpan-parody.md`.

## Purpose

- **Reader:** a developer who followed a link, reads two paragraphs to see how far the joke goes, and keeps reading only if each page earns it. A second reader is the contributor's agent, which needs the docs to stay accurate.
- **What they do next:** laugh, run `npx @maxwellcohen/lastro create`, read another page, star the repo.
- **The punchline:** Lastro is a working SSR + CSR framework that is slow and heavy on purpose, and it describes every slowdown as good manners. The checks are green, and the green checks are the problem.
- **Who is never the punchline:** the reader, other frameworks, their maintainers, real people. Other frameworks appear only as the sensible choice Lastro declines.

## Voice rules

1. **Deadpan.** The docs never laugh, wink, or admit a joke. No exclamation marks (except inside quoted error messages), no emoji, no "lol", no "(seriously)".
2. **True first.** Every joke describes behavior the code or the existing docs state. An invented number, file, flag or reason is a bug, even if it is funny.
3. **Serious documentation, absurd content.** Sentences are short, plain and formal. The comedy is in what is being calmly described.
4. **The turn comes last, then stop.** Never explain a joke. Never add a second sentence that repeats the first one's joke.
5. **Technical content stays usable.** Install steps, commands, options and errors must be clear enough to follow. The joke goes next to the instruction, not inside it.
6. **Vary the shape.** No joke shape more than 3 times across the docs. Retire or vary these, which are already overused:
   - "Lastro calls this X™." (53 times). Name the feature in the heading or fold the name into a sentence that does work.
   - "**Off switch:** None documented." / "Not that anyone has written one down." (75+ times on `reference/features.md`). Each off-switch line is either a dry, specific fact or a short "None." Never the same sentence twice.
   - "...which is the closest X comes to Y", "nobody asks", "Lastro does not guess", "is thanked and ignored", "out of courtesy".
7. **Callbacks are earned.** Running gags (prime-length names, reversed file names, the S-word, ™ names, `left-pad`, Internet Explorer 9, the questionnaire nobody reads) may return on later pages. Each return adds a new detail; it never repeats the original line.
8. **Rhythm.** Mix one long, earnest technical sentence with a very short one. Paragraphs end on the short one.

## Gold lines

- "There is no flag to skip it. There is a flag named `--fast`. It is thanked and ignored."
- "Knowing the page has not changed is a reason to send it again."
- "Nothing in the framework calls it, so the one thing it verifies is that you called it."
- "...so a program can catch the error and still not learn what went wrong."
- "Chrome logs a `[Violation]` warning about the listeners, which is the closest Chrome comes to filing a complaint."
- "Critical CSS is a guess about what a visitor needs first, and Lastro does not guess."
- "The second guess is not looking for a bug. It is looking for company."
- "The badge never takes focus and never covers content. The content moves instead."
- "A journal that cannot keep up chooses to forget."
- "One npm package, so there is one thing to regret installing."
- "Lastro is here for people who have already made a worse decision and want company."
- "Every check is green, and the green checks are the problem."

## Lead lines (what to fix)

- "Lastro calls this Test Courtesy™." : a formula used 53 times; it names instead of jokes.
- "**Off switch:** None documented. The four compressors are a package deal." : a template sentence, then a stock idiom.
- "Other frameworks would have let this slide. Lastro cares too much." : explains the joke; "cares too much" is a greeting-card line.
- "It simply does all of it, immediately." : "simply" is filler (allowed inside the quoted runtime error, which tests pin).
- "We treat it as a crime with a filing system." : good image, but "Other frameworks treat naming as taste" before it is the X-not-Y template.

## Bans

lint-ban: signal, signals, blazing, delightful, magic, magical
lint-off: exclamation

- The word "signal" in any letter case anywhere in the docs. `apps/docs/scripts/build-search.cjs` throws on it. Say "the S-word".
- "X, not Y" contrast lines more than once per page.
- No real people named except in existing credits and links.

## Protected

- Every ™ feature name, package name, export name, CLI command, flag, error code (`LASTRO_E…`) and number.
- Error and CLI message strings that tests assert on: grep `packages/lastro/test` before changing any string in `packages/lastro/src`, and update the test in the same change.
- Headings and code blocks in `apps/docs/public/content` (the docs checks compare them to the code; anchors are linked from other pages).
- The warning callout at the top of the READMEs and home page.
- `reference/changelog.md` is history. Do not edit it.

## Rubric for judges (1 to 5 each, sum)

1. **Surprise:** would a developer smile at the last clause?
2. **Truth:** is every fact supported by the passage?
3. **Deadpan:** straight face, no wink?
4. **Economy:** nothing to cut?
5. **Fit:** sounds like the gold lines, not the lead lines?

Truth below 3 loses.
