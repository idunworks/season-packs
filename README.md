# Season packs

Give your Svelte site a holiday coat for a few weeks: snow, a string of lights that glows at night,
your mascot in a santa hat, something stupid sliding across the screen, and words to match. A season
is one JSON file and a folder of pictures. When it's over, switch it off. Nothing to untangle, nothing
to put back in the attic.

It runs live on [idunworks.com](https://idunworks.com/?theme=jul), where a pink chimp in a tomte cap
crashes down the page on a pulka every half minute. A second site, [rugd.se](https://rugd.se/?season=jul),
has a different theme and no mascot, and installed it from this README alone; the link sets a cookie,
[`?season=off`](https://rugd.se/?season=off) takes it away, and the shop and checkout stay plain.

Why it exists: [Holiday decorations you never put away](https://idunworks.com/holiday-decorations-you-never-put-away).

**Status: early (0.1).** One pack so far (Swedish Christmas, `packs/jul`). Easter, Midsommar and
Halloween are next, one at a time.

## Try it

You need a Svelte 5 site (SvelteKit or plain Vite).

```bash
pnpm add github:idunworks/season-packs
```

1. **Copy a pack** into your public folder: `packs/jul` → `static/seasons/jul/`.
2. **Describe your site once** (the *host*): which element the season lives on, how your site says
   "dark mode", and which of your colours the pack may repaint.

   ```js
   // src/lib/season-host.js
   export const host = {
   	scope: (id) => `.site.season-${id}`, // put class="site season-jul" on your page wrapper
   	night: 'html.dark',                   // or ':root[data-theme="dark"]', whatever your site uses
   	tokens: { accent: '--brand', highlight: '--brand-2' }, // pack colour -> your CSS variable
   	ui: { ink: '#111', accent: 'var(--brand)', font: 'inherit', glow: 'var(--brand-2)' },
   	spots: ['hero'],                      // where a tree may stand
   	places: ['card', 'drape-below'],      // where the lights may go
   	mascot: true                          // a mascot to dress; false = no mascot, costume left out
   };
   ```

3. **Mark the places** in your markup: `data-season="card"` on a box that gets lights round it,
   `data-season="drape-below"` on a header to hang lights under it, `data-season-spot="hero"` where
   the tree stands.
4. **Mount it** in your layout:

   ```svelte
   <script>
   	import { parsePack, SeasonStyle, SeasonLayer, SetPiece } from '@idunworks/season-packs';
   	import raw from '../../static/seasons/jul/season.json';
   	import { host } from '$lib/season-host.js';
   	import { dev } from '$app/environment';

   	const pack = parsePack(raw); // a broken pack fails the build, with every problem listed
   	const base = '/seasons/jul/';
   </script>

   <div class="site season-jul">
   	<header data-season="drape-below">…</header>
   	<div data-season-spot="hero"><SetPiece settings={pack.effects.tree} {base} /></div>
   	<SeasonStyle {pack} {host} {base} {dev} />
   	<SeasonLayer {pack} {base} />
   </div>
   ```

   No import at build time? `const { pack, base } = await loadPack('/seasons/jul/')` fetches it.

That's it. Take the class off the wrapper in January.

## What's in a pack

```
seasons/jul/
  season.json        the words, the colours, which effects are on
  sled.svg           the ride (moves inside the file)
  mitten.svg         the thrower (a lovikavante)
  julgran.svg        the tree by day, julgran-night.svg lit, julgran-blink.svg every other beat
  costume.svg        the mascot's outfit, drawn in the mascot's own coordinates
  lights/            the light string: frame-* round boxes, drape-* hanging (day, a, b)
```

```json
{
  "id": "jul",
  "name": "Swedish Christmas",
  "tokens": {
    "day": { "accent": "#ff3b4a", "highlight": "#ffc21a", "fir": "#0f4a26" },
    "night": { "wall": "#0b1430" }
  },
  "copy": { "nav.stamp": "Lucka #24", "sayings": ["Ho ho hotfix.", "Glögg-driven development."] },
  "effects": {
    "snow": {},
    "lights": { "frame": "lights/frame", "drape": "lights/drape" },
    "ride": { "sprite": "sled.svg", "first": 2.6, "every": 38, "shout": "OOOK!", "crash": "PLOFF!" },
    "throw": { "sprite": "mitten.svg", "every": 13, "button": "Snöboll!", "label": "Throw a snowball", "splat": "SPLAT!" },
    "tree": { "sprite": "julgran.svg", "night": "julgran-night.svg", "blink": "julgran-blink.svg", "spot": "hero" }
  },
  "mascot": { "costume": "costume.svg" }
}
```

- **Colours** a site maps (`accent`, `highlight`…) repaint the site's own variables. Any other name
  is the season's own and arrives as `--season-<name>` (here `--season-fir`) for your CSS to use.
  Colours are plain `#hex`, nothing else.
- **Words** use your site's own keys. Read them with `packText(pack, 'nav.stamp')` and
  `packList(pack, 'sayings')`; a missing key is an error that names it, never an "undefined" on the page.
- **Effects** are only on when the pack lists them. Times are in seconds.

| Effect | What it does | Settings |
|---|---|---|
| `snow` | a still blanket of flakes in three depths and a few single flakes falling, over everything, never in the way; light on slow machines (only the falling flakes move, by transform) | none |
| `lights` | a string of lights round every `data-season` box; off by day, glowing and chasing at night | `frame`, `drape` |
| `ride` | the sprite slides down the screen now and then, and crashes | `sprite`, `first`, `every`, `shout`, `crash` |
| `throw` | a sprite pops up and throws something that splats; a button throws on demand | `sprite`, `every`, `button`, `label`, `splat` |
| `tree` | a set piece on a spot, with its own night picture and blink | `sprite`, `night`, `blink`, `spot` |
| `mascot` | an outfit laid over your mascot | `costume` |

## Good to know

- **Reduced motion** is respected: no snow, no rides, no timed throws, lights on but still. The throw
  button still works; its ball just lands.
- **Safe to inline.** A pack can only hold plain names, `#hex` colours and paths inside its own folder,
  so nothing in it can break out of the `<style>` tag the colours go in.
- **Your own calm switch counts too.** If your site has a "less motion" toggle, pass it on:
  `<SeasonLayer {pack} {base} still={calmOn} />` stops the snow and rides, and `still: 'html[data-calm]'`
  in the host (a selector your toggle sets) rests the lights and the tree's blink.
- **Leave an effect out** on one site by handing it a copy of the pack without it, e.g.
  `{ ...pack, effects: { ...pack.effects, throw: undefined } }` where a fixed button would cover
  your own (a size picker, a buy button).
- **Your layout wins.** A marked place gets `position: relative` only when your own CSS doesn't
  position it, so a sticky header stays sticky. The hanging lights reach past the box: a place with
  `overflow: hidden` clips the top few pixels of a drape.
- **Keep it off the till.** Mount the season where people browse, not where they pay: on a shop,
  leave the cart, checkout and any designer or editor without it.
- **Fits or says so.** In development, `checkContract` lists what a pack asks for that your site
  doesn't have (a spot, a place, a mascot).
- **Run the tests:** `npm test` (plain `node --test`, no dependencies).

## The tomtar

The hairy tomte monsters on idunworks.com aren't in this pack. Some tomtar, each a little
different, are on tees [in the T-lab](https://idunworks.com/tee-lab).

## License

MIT. See [LICENSE](LICENSE).
