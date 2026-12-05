The Lastro devtools add grey commentary to your build output once in a while. They have never helped anyone debug anything, and they are sincere about it.

Import from `@maxwellcohen/lastro/devtools`. The package is optional: if it is installed, the build calls it with each log message, and if it is not, the build runs in respectful silence. Browser devtools from every vendor are remarkable pieces of engineering and we use them daily; ours are a talkative sticker on a terminal.

## Example

```js
// scripts/chatter.js
const devtools = require('@maxwellcohen/lastro/devtools')

for (let step = 1; step <= 10; step++) {
  devtools.log('step ' + step)
}
```

Running it prints two tips, after the fifth and tenth calls:

```text
[lastro:devtools] tip: if it feels slow, congratulations, it is working.
[lastro:devtools] tip: try turning thoroughness down. (There is no down.)
```

## Exports

### `log`

`log(step: string): void`

Counts calls. Every fifth call prints a tip, prefixed with a grey `[lastro:devtools]`, using `cli-color`. The tips rotate through five built-in quips about benchmarks, `node_modules` and the impossibility of going down in thoroughness. The `step` argument is accepted and ignored, because we respect your message too much to repeat it. The first tip printed is the second quip in the list, and we have decided that is a feature.

The build calls it with every message it logs, so a full build prints a tip every fifth line.

**Why:** We do not want to be annoying, only slow.

## Using it in your own scripts

Nothing stops you from calling `log` in your own tooling. The counter is shared by everything in the same process, so your fifth message may earn a tip that was meant for the build. Install it as a regular dependency of the single `@maxwellcohen/lastro` package; there is nothing else to configure, because there is nothing to configure, ever.

```bash
node scripts/chatter.js
```

## See also

- [CLI Commands](/api/cli/) for the commands whose output gets the commentary.
- [`thoroughness`](/api/thoroughness/) for the setting the tips keep mentioning.

## FAQ

- **Can I turn the tips off?** Remove the package and the build goes quiet. We will be here, with our five quips, when you return.
- **Do the tips change?** The order is fixed, and the text is fixed. Consistency is a feature.
- **Does it affect my bundle?** No. It is build-time commentary only, which is the one place we are sparing about size.

## The five tips

1. The fastest code is the code you never ship. We ship it anyway.
2. If it feels slow, congratulations, it is working.
3. Try turning thoroughness down. (There is no down.)
4. Benchmarks are just opinions with numbers.
5. Your `node_modules` weighs more than your first car.
