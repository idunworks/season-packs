// A season pack's CSS (PLAN_season_packs.md §5): its colours through the site's token
// map, the effects' own look (--season-ui-*), and the effects that are pure CSS (the
// light string round the site's marked places, a set piece's day/night switch). Plain
// JS with no imports, so scripts/theme-contrast.mjs reads the same colours the site
// paints. Everything here comes from a parsePack'd pack (names and #hex only, asset
// paths without quotes or brackets) and the site's own host object, so it is safe
// to put in a <style> tag as it is.

/**
 * @typedef {import('./pack.js').SeasonPack} SeasonPack
 * @typedef {import('./pack.js').SeasonHost} SeasonHost
 * @typedef {import('./pack.js').TokenSet} TokenSet
 */

/**
 * The pack's colours as CSS, through the host's token map: a block for the day on
 * the host's scope, and one for the night under the host's night selector. A token
 * the map names becomes the site's own variable (accent -> --pink on Riot); any other
 * is the season's own colour and becomes --season-<name>, for the season's CSS to use.
 * The host's ui values ride in the day block as --season-ui-<name>.
 * @param {SeasonPack} pack
 * @param {SeasonHost} host
 * @returns {string}
 */
export function packCss(pack, host) {
	const scope = host.scope(pack.id);
	/** @param {string[]} lines @param {string} selector */
	const block = (lines, selector) => `${selector} {\n${lines.join('\n')}\n}\n`;
	/** @param {TokenSet} set */
	const colours = (set) => Object.entries(set).map(([name, value]) => `\t${host.tokens[name] ?? `--season-${name}`}: ${value};`);
	const ui = Object.entries(host.ui ?? {}).map(([name, value]) => `\t--season-ui-${name}: ${value};`);
	let css = block([...colours(pack.tokens.day), ...ui], `:root ${scope}`);
	if (pack.tokens.night) css += block(colours(pack.tokens.night), `${host.night} ${scope}`);
	return css;
}

const DRAPES = { 'drape-below': 'bottom: -38px;', 'drape-above': 'top: -6px;' };

/**
 * The CSS-only effects: the light string (a border-image frame round every marked place,
 * a drape hanging off the drape-below/drape-above places; off by day, glowing and
 * chasing at night, still for reduced motion) and a set piece's day/night pictures.
 * @param {SeasonPack} pack
 * @param {SeasonHost} host
 * @param {string} base  the URL of the pack's folder, ending in /
 * @returns {string}
 */
export function effectsCss(pack, host, base) {
	const scope = host.scope(pack.id);
	const night = `${host.night} ${scope}`;
	const out = [];
	// still: reduced motion, and the site's own motion switch when the host names one
	// (host.still, e.g. 'html[data-calm]'): the same rule, once in the media query and
	// once for the element under the site's still selector
	/** @param {string} target @param {string} pseudo @param {string} body */
	const rest = (target, pseudo, body) =>
		[
			`@media (prefers-reduced-motion: reduce) {\n\t${target}${pseudo} {\n${body}\n\t}\n}`,
			...(host.still ? [`${target}:is(${host.still} *)${pseudo} {\n${body.replace(/^\t/gm, '')}\n}`] : [])
		];
	const lights = pack.effects.lights;
	const places = host.places ?? [];
	if (lights && places.length) {
		const frames = places.filter((p) => !(p in DRAPES)).map((p) => `[data-season='${p}']`);
		const drapes = lights.drape ? places.filter((p) => p in DRAPES).map((p) => `[data-season='${p}']`) : [];
		const url = (/** @type {string} */ stem, /** @type {string} */ phase) => `url('${base}${stem}-${phase}.svg')`;
		const chase = `season-${pack.id}-chase`;
		out.push(`${scope} {\n\t--season-frame: ${url(lights.frame, 'day')};${lights.drape ? `\n\t--season-drape: ${url(lights.drape, 'day')};` : ''}\n}`);
		if (frames.length) {
			const on = `:is(${frames.join(', ')})`;
			out.push(
				`${scope} ${on}::before {\n\tcontent: '';\n\tposition: absolute;\n\tinset: -17px;\n\tz-index: 4;\n\tborder: 20px solid transparent;\n\tborder-image: var(--season-frame) 40 round;\n\tpointer-events: none;\n}`,
				`:where(${scope} ${on}) {\n\tposition: relative;\n}`,
				`${night} ${on}::before {\n\tfilter: drop-shadow(0 0 5px color-mix(in srgb, var(--season-ui-glow) 55%, transparent));\n\tanimation: ${chase}-frame 1.6s infinite;\n}`,
				`@keyframes ${chase}-frame {\n\t0%,\n\t49.9% {\n\t\tborder-image-source: ${url(lights.frame, 'a')};\n\t}\n\t50%,\n\t100% {\n\t\tborder-image-source: ${url(lights.frame, 'b')};\n\t}\n}`,
				...rest(`${night} ${on}`, '::before', `\t\tanimation: none;\n\t\tborder-image-source: ${url(lights.frame, 'a')};`)
			);
		}
		if (lights.drape && drapes.length) {
			const on = `:is(${drapes.join(', ')})`;
			out.push(
				`${scope} ${on}::after {\n\tcontent: '';\n\tposition: absolute;\n\tleft: 0;\n\tright: 0;\n\theight: 34px;\n\tz-index: 5;\n\tbackground: var(--season-drape) 0 0 / auto 34px repeat-x;\n\tpointer-events: none;\n}`,
				`:where(${scope} ${on}) {\n\tposition: relative;\n}`,
				...places.filter((p) => p in DRAPES).map((p) => `${scope} [data-season='${p}']::after {\n\t${DRAPES[/** @type {keyof typeof DRAPES} */ (p)]}\n}`),
				`${night} ${on}::after {\n\tfilter: drop-shadow(0 0 6px color-mix(in srgb, var(--season-ui-glow) 60%, transparent));\n\tanimation: ${chase}-drape 1.6s infinite;\n}`,
				`@keyframes ${chase}-drape {\n\t0%,\n\t49.9% {\n\t\tbackground-image: ${url(lights.drape, 'a')};\n\t}\n\t50%,\n\t100% {\n\t\tbackground-image: ${url(lights.drape, 'b')};\n\t}\n}`,
				...rest(`${night} ${on}`, '::after', `\t\tanimation: none;\n\t\tbackground-image: ${url(lights.drape, 'a')};`)
			);
		}
	}
	if (pack.effects.tree?.night) {
		out.push(
			`${scope} :is([data-season-show='night'], [data-season-show='blink']) {\n\tdisplay: none;\n}`,
			`${night} [data-season-show='day'] {\n\tdisplay: none;\n}`,
			`${night} [data-season-show='night'] {\n\tdisplay: block;\n}`
		);
		// the blink frame over the night picture, every other beat; page CSS, so reduced
		// motion can stop it (an animation inside an image file can't be stopped)
		if (pack.effects.tree.blink) {
			const blink = `season-${pack.id}-blink`;
			out.push(
				`${night} [data-season-show='blink'] {\n\tdisplay: block;\n\tanimation: ${blink} 1.6s steps(1) infinite;\n}`,
				`@keyframes ${blink} {\n\t0% {\n\t\topacity: 1;\n\t}\n\t50% {\n\t\topacity: 0;\n\t}\n}`,
				...rest(`${night} [data-season-show='blink']`, '', '\t\tdisplay: none;')
			);
		}
	}
	return out.length ? `${out.join('\n')}\n` : '';
}

/**
 * The whole <style> tag for a pack: its colours and its CSS-only effects. Built here in
 * plain JS, not in a .svelte template: Svelte preprocessors (vite-plugin-svelte's dev CSS
 * hot reload) rewrite any "<style>" they find in a component's source, even inside a string,
 * and only on some builds, which made the server's and the browser's tag differ.
 * @param {SeasonPack} pack
 * @param {SeasonHost} host
 * @param {string} base
 * @returns {string}
 */
export function seasonStyleTag(pack, host, base) {
	return `<style data-season-tokens="${pack.id}">${packCss(pack, host)}${effectsCss(pack, host, base)}</style>`;
}
