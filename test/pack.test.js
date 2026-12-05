// The package's own checks, with no dependencies: npm test (node --test)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkContract, effectsCss, loadPack, packCss, packList, packText, parsePack, seasonStyleTag } from '../src/index.node.js';
import { readFileSync as read } from 'node:fs';

const jul = JSON.parse(readFileSync(new URL('../packs/jul/season.json', import.meta.url), 'utf8'));

/** a site with a .site.season-<id> shell, dark mode as html.dark, one spot and two places */
const host = {
	scope: (id) => `.site.season-${id}`,
	night: 'html.dark',
	tokens: { accent: '--brand', highlight: '--brand-2' },
	ui: { ink: '#111', accent: 'var(--brand)', font: 'inherit', glow: 'var(--brand-2)' },
	spots: ['hero'],
	places: ['card', 'drape-below'],
	mascot: true
};

test('the jul pack that ships reads clean and fits the example site', () => {
	const pack = parsePack(jul);
	assert.equal(pack.id, 'jul');
	assert.equal(typeof packText(pack, 'nav.stamp'), 'string');
	assert.ok(packList(pack, 'sayings').length > 3);
	assert.deepEqual(checkContract(pack, host), []);
});

test('a broken pack lists every problem at once', () => {
	assert.throws(
		() => parsePack({ id: 'Bad', name: '', tokens: { day: { accent: 'red' } }, copy: { x: '' }, effects: { fireworks: {} } }),
		(e) => ['id:', 'name:', 'tokens.day.accent', 'copy "x"', 'effects.fireworks'].every((bit) => e.message.includes(bit))
	);
});

test('nothing in a pack can break out of a style tag or the pack folder', () => {
	const base = { id: 't', name: 'T', tokens: { day: { accent: '#fff' } }, copy: {} };
	assert.throws(() => parsePack({ ...base, tokens: { day: { accent: '#fff;}</style>' } } }), /not a #hex colour/);
	for (const bad of ['/x.svg', '../x.svg', "x.svg')", 'https://e.example/x.svg']) {
		assert.throws(() => parsePack({ ...base, effects: { tree: { sprite: bad, spot: 'hero' } } }), /a file in the pack's folder/);
	}
});

test("a spot the site doesn't have is named, not ignored", () => {
	const pack = parsePack({ ...jul, effects: { ...jul.effects, tree: { ...jul.effects.tree, spot: 'sidebar' } } });
	assert.deepEqual(checkContract(pack, host), ['effects.tree.spot "sidebar": this site has no such spot (it has: hero)']);
});

test("colours go through the site's map; the season's own become --season-*", () => {
	const css = packCss(parsePack(jul), host);
	assert.match(css, /^:root \.site\.season-jul \{\n/);
	assert.ok(css.includes('\t--brand: #ff3b4a;'));
	assert.ok(css.includes('\t--season-fir: #0f4a26;'));
	assert.ok(css.includes('html.dark .site.season-jul {'));
});

test('lights wrap the marked places, and stop for reduced motion', () => {
	const css = effectsCss(parsePack(jul), host, '/seasons/jul/');
	assert.ok(css.includes(".site.season-jul :is([data-season='card'])::before {"));
	assert.ok(css.includes("url('/seasons/jul/lights/frame-day.svg')"));
	assert.ok(css.includes('@media (prefers-reduced-motion: reduce)'));
});

test("a place keeps its own position (a sticky header stays sticky): the pack's is a fallback", () => {
	const css = effectsCss(parsePack(jul), host, '/seasons/jul/');
	// :where() weighs nothing, so any rule of the site's own (position: sticky) wins
	assert.ok(css.includes(":where(.site.season-jul :is([data-season='drape-below'])) {\n\tposition: relative;\n}"));
	assert.ok(!/^\.site\.season-jul [^{]*\{\n\tposition: relative;/m.test(css));
});

test('a site without a mascot says so, and the costume is left out quietly', () => {
	const pack = parsePack(jul);
	assert.deepEqual(checkContract(pack, { ...host, mascot: false }), []);
	const { mascot, ...silent } = host;
	assert.equal(checkContract(pack, silent).length, 1);
	assert.match(checkContract(pack, silent)[0], /^mascot\.costume: /);
});

test('loadPack fetches a folder, and refuses a missing file', async () => {
	const answer = (status, body) => async () => ({ ok: status === 200, status, json: async () => body });
	const got = await loadPack('/seasons/jul/', answer(200, jul));
	assert.equal(got.base, '/seasons/jul/');
	await assert.rejects(loadPack('/seasons/x/', answer(404, null)), /answered 404/);
});

test('the style tag is built in JS, never written in a component (preprocessors rewrite those)', () => {
	const pack = parsePack(jul);
	const tag = seasonStyleTag(pack, host, '/seasons/jul/');
	assert.ok(tag.startsWith('<style data-season-tokens="jul">') && tag.endsWith('</style>'));
	assert.equal(tag, `<style data-season-tokens="jul">${packCss(pack, host)}${effectsCss(pack, host, '/seasons/jul/')}</style>`);
	for (const f of ['SeasonStyle', 'SeasonLayer', 'SetPiece', 'Snow', 'Ride', 'Throw']) {
		const src = read(new URL(`../src/${f}.svelte`, import.meta.url), 'utf8').replace(/<style>[\s\S]*?<\/style>\s*$/, '');
		assert.ok(!/<style[\s>]/.test(src), `${f}.svelte writes a <style> tag outside its own style block`);
	}
});

test("a site's own motion switch rests the lights and the blink, as reduced motion does", () => {
	const pack = parsePack(jul);
	const css = effectsCss(pack, { ...host, still: 'html[data-calm]' }, '/seasons/jul/');
	assert.ok(css.includes(":is([data-season='drape-below']):is(html[data-calm] *)::after {\n\tanimation: none;\n\tbackground-image: url('/seasons/jul/lights/drape-a.svg');\n}"));
	assert.ok(css.includes(":is([data-season='card']):is(html[data-calm] *)::before {\n\tanimation: none;"));
	assert.ok(css.includes("[data-season-show='blink']:is(html[data-calm] *) {\n\tdisplay: none;\n}"));
	// still under reduced motion too
	assert.equal(css.match(/@media \(prefers-reduced-motion: reduce\)/g).length, 3);
});

test('a host without a motion switch gets exactly the CSS it got before', async () => {
	const old = await import(process.env.OLD_CSS ?? '../src/css.js');
	const pack = parsePack(jul);
	assert.equal(effectsCss(pack, host, '/seasons/jul/'), old.effectsCss(pack, host, '/seasons/jul/'));
	assert.ok(!effectsCss(pack, host, '/seasons/jul/').includes(' *)'));
});
