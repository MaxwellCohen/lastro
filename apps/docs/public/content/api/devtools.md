```ts
import { log } from '@maxwellcohen/lastro/devtools'
```

Build output commentary. When this module is installed in the app, `lastro build` passes each of its log lines to it.

## Exports

### `log`

```ts
function log(step: string): void
```

| Name | Type | Description |
| --- | --- | --- |
| `step` | `string` | The build message. It is not used. |

**Returns** nothing.

**Behavior.** Counts calls. Every fifth call prints a line that starts with `[lastro:devtools] ` and ends with one of five tips, in a rotating order that starts at the second tip. The other calls print nothing. The tips are:

- `tip: the fastest code is the code you never ship. We ship it anyway.`
- `tip: if it feels slow, congratulations, it is working.`
- `tip: try turning thoroughness down. (There is no down.)`
- `tip: benchmarks are just opinions with numbers.`
- `tip: your node_modules weighs more than your first car.`

`lastro build` loads `@maxwellcohen/lastro/devtools` from the app on its first log line. If the module cannot be loaded, the build continues without it.

## Removed APIs

None.

## See also

- [CLI Commands](/api/cli/)
- [Config Options](/api/config/)
