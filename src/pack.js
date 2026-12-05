// Season packs (docs/plans/PLAN_season_packs.md): a season is data, one season.json
// plus a folder of images, and this file reads it. Plain JS with JSDoc and no imports,
// so node tools (scripts/theme-contrast.mjs) use the same code as the site. This folder
// (src/lib/seasons) knows no theme: it is what moves into @idunworks/season-packs.
//
// A pack:
//   id, name     strings
//   tokens       { day: {name: colour}, night?: {name: colour} }, colours as #hex
//   copy         { "dotted.key": string | string[] }, the site's own text keys
//   effects      { snow?, ride?, throw?, tree?, lights? }, each one's settings (EFFECTS)
//   mascot       { costume }: an overlay drawn in the site's mascot's own coordinates
//   extras       anything a host keeps for itself, unread here (e.g. a tee's prints)
// Image settings are paths inside the pack's folder (sled.svg, lights/frame).

/**
 * @typedef {Record<string, string>} TokenSet
 * @typedef {{ sprite: string, first: number, every: number, shout: string, crash: string }} RideEffect
 * @typedef {{ sprite: string, every: number, button: string, label: string, splat: string }} ThrowEffect
 * @typedef {{ sprite: string, night?: string, blink?: string, spot: string }} TreeEffect
 * @typedef {{ frame: string, drape?: string }} LightsEffect
 * @typedef {{ snow?: {}, ride?: RideEffect, throw?: ThrowEffect, tree?: TreeEffect, lights?: LightsEffect }} Effects
 * @typedef {{ id: string, name: string, tokens: { day: TokenSet, night?: TokenSet },
 *   copy: Record<string, string | string[]>, effects: Effects, mascot?: { costume: string },
 *   extras: Record<string, unknown> }} SeasonPack
 * @typedef {object} SeasonHost  the site's side of the contract (PLAN_season_packs.md §4)
 * @property {(id: string) => string} scope   the selector a pack's look lives under
 * @property {string} night                    the selector that means "dark mode is on"
 * @property {Record<string, string>} tokens   pack colour role -> the site's own variable
 * @property {Record<string, string>} [ui]     the effects' own look (ink, accent, font...) as CSS values
 * @property {string[]} [spots]                where a set piece may stand (data-season-spot)
 * @property {string[]} [places]               data-season places the lights may wrap
 * @property {boolean} [mascot]                the site has a mascot a costume can go on
 */

const NAME = /^[a-z][a-z0-9-]*$/;
const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const COPY_KEY = /^[A-Za-z][\w-]*(?:\.[\w-]+)*$/;
// a file inside the pack's folder: no leading slash, no "..", no quotes or brackets,
// so it can go into an img src or a CSS url('') as it is
const ASSET = /^(?!\/)(?!.*\.\.)[\w./-]+$/;

/** Each effect's fields: 'n' seconds above 0, 's' a text, 'a' a file in the pack; '?' optional. */
const EFFECTS = {
	snow: {},
	ride: { sprite: 'a', first: 'n', every: 'n', shout: 's', crash: 's' },
	throw: { sprite: 'a', every: 'n', button: 's', label: 's', splat: 's' },
	tree: { sprite: 'a', night: 'a?', blink: 'a?', spot: 's' },
	lights: { frame: 'a', drape: 'a?' }
};

/** @param {unknown} v @returns {v is Record<string, any>} */
const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);

/** @param {unknown} set @param {string} where @param {string[]} problems */
function checkTokens(set, where, problems) {
	if (!isObject(set)) return problems.push(`${where} must be an object of name: #hex`);
	for (const [name, value] of Object.entries(set)) {
		if (!NAME.test(name)) problems.push(`${where}.${name}: a token name is lower-case letters, digits and dashes`);
		if (typeof value !== 'string' || !HEX.test(value)) problems.push(`${where}.${name}: "${value}" is not a #hex colour`);
	}
}

/** @param {unknown} copy @param {string[]} problems */
function checkCopy(copy, problems) {
	if (!isObject(copy)) return problems.push('copy must be an object of "key": text');
	for (const [key, value] of Object.entries(copy)) {
		if (!COPY_KEY.test(key)) problems.push(`copy "${key}": a key is dotted words, e.g. "nav.stamp"`);
		const ok =
			(typeof value === 'string' && value.trim() !== '') ||
			(Array.isArray(value) && value.length > 0 && value.every((v) => typeof v === 'string' && v.trim() !== ''));
		if (!ok) problems.push(`copy "${key}": text, or a list of texts, none empty`);
	}
}

/** @param {unknown} effects @param {string[]} problems */
function checkEffects(effects, problems) {
	if (effects === undefined) return;
	if (!isObject(effects)) return problems.push('effects must be an object');
	for (const [name, settings] of Object.entries(effects)) {
		const fields = EFFECTS[/** @type {keyof typeof EFFECTS} */ (name)];
		if (!fields) {
			problems.push(`effects.${name}: unknown effect (known: ${Object.keys(EFFECTS).join(', ')})`);
			continue;
		}
		if (!isObject(settings)) {
			problems.push(`effects.${name} must be an object`);
			continue;
		}
		for (const [field, spec] of Object.entries(fields)) {
			const v = settings[field];
			const kind = spec.replace('?', '');
			if (spec.endsWith('?') && v === undefined) continue;
			if (kind === 'n' && !(typeof v === 'number' && v > 0)) problems.push(`effects.${name}.${field}: seconds, a number above 0`);
			if (kind === 's' && !(typeof v === 'string' && v.trim() !== '')) problems.push(`effects.${name}.${field}: a non-empty text`);
			if (kind === 'a' && !(typeof v === 'string' && ASSET.test(v))) problems.push(`effects.${name}.${field}: a file in the pack's folder, e.g. "sled.svg"`);
		}
		for (const field of Object.keys(settings)) {
			if (!(field in fields)) problems.push(`effects.${name}.${field}: unknown setting`);
		}
	}
}

/**
 * A season.json, checked. Throws one error listing every problem, so a broken pack
 * fails the build with readable lines instead of half-skinning a page.
 * @param {unknown} raw
 * @returns {SeasonPack}
 */
export function parsePack(raw) {
	/** @type {string[]} */
	const problems = [];
	if (!isObject(raw)) throw new Error('season pack: not an object');
	const r = /** @type {Record<string, any>} */ (raw);
	if (typeof r.id !== 'string' || !NAME.test(r.id)) problems.push('id: lower-case letters, digits and dashes');
	if (typeof r.name !== 'string' || r.name.trim() === '') problems.push('name: a non-empty text');
	if (!isObject(r.tokens)) problems.push('tokens must be an object with "day" (and "night")');
	else {
		checkTokens(r.tokens.day, 'tokens.day', problems);
		if (r.tokens.night !== undefined) checkTokens(r.tokens.night, 'tokens.night', problems);
	}
	checkCopy(r.copy, problems);
	checkEffects(r.effects, problems);
	if (r.mascot !== undefined && !(isObject(r.mascot) && typeof r.mascot.costume === 'string' && ASSET.test(r.mascot.costume))) {
		problems.push('mascot.costume: a file in the pack\'s folder, e.g. "costume.svg"');
	}
	if (r.extras !== undefined && !isObject(r.extras)) problems.push('extras must be an object');
	if (problems.length) throw new Error(`season pack "${r.id ?? '?'}":\n  ${problems.join('\n  ')}`);
	return { id: r.id, name: r.name, tokens: r.tokens, copy: r.copy, effects: r.effects ?? {}, mascot: r.mascot, extras: r.extras ?? {} };
}

/**
 * What a pack asks of the site that the site doesn't have (the host contract): a set
 * piece for a spot it hasn't marked, lights with no places, a costume with no mascot.
 * Empty when the pack fits. A site shows these in development, so nothing fails silently.
 * @param {SeasonPack} pack @param {SeasonHost} host @returns {string[]}
 */
export function checkContract(pack, host) {
	const out = [];
	const spot = pack.effects.tree?.spot;
	if (spot && !(host.spots ?? []).includes(spot)) {
		out.push(`effects.tree.spot "${spot}": this site has no such spot (it has: ${(host.spots ?? []).join(', ') || 'none'})`);
	}
	if (pack.effects.lights && !(host.places ?? []).length) out.push('effects.lights: this site marks no data-season places to wrap');
	// mascot: false is the site saying "no mascot here": the costume is left out, nothing to report
	if (pack.mascot && host.mascot === undefined) out.push('mascot.costume: this site says nothing about a mascot (mascot: true to dress it, false to leave the costume out)');
	return out;
}

/**
 * A text from the pack's copy, or an error naming the missing key.
 * @param {SeasonPack} pack @param {string} key @returns {string}
 */
export function packText(pack, key) {
	const v = pack.copy[key];
	if (typeof v !== 'string') throw new Error(`season pack "${pack.id}": copy "${key}" is missing or not a text`);
	return v;
}

/**
 * A list of texts from the pack's copy, or an error naming the missing key.
 * @param {SeasonPack} pack @param {string} key @returns {string[]}
 */
export function packList(pack, key) {
	const v = pack.copy[key];
	if (!Array.isArray(v)) throw new Error(`season pack "${pack.id}": copy "${key}" is missing or not a list`);
	return v;
}
