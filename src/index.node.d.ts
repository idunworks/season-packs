// Types for the parts that run without Svelte (pack.js, css.js, load.js).

export type TokenSet = Record<string, string>;
export interface RideEffect { sprite: string; first: number; every: number; shout: string; crash: string }
export interface ThrowEffect { sprite: string; every: number; button: string; label: string; splat: string }
export interface TreeEffect { sprite: string; night?: string; blink?: string; spot: string }
export interface LightsEffect { frame: string; drape?: string }
export interface Effects {
	snow?: Record<string, never>;
	ride?: RideEffect;
	throw?: ThrowEffect;
	tree?: TreeEffect;
	lights?: LightsEffect;
}

/** A season.json, as parsePack returns it. */
export interface SeasonPack {
	id: string;
	name: string;
	tokens: { day: TokenSet; night?: TokenSet };
	copy: Record<string, string | string[]>;
	effects: Effects;
	mascot?: { costume: string };
	extras: Record<string, unknown>;
}

/** Your site's side of the contract: where a pack's look lives and what it may touch. */
export interface SeasonHost {
	/** the selector a pack's look lives under, e.g. (id) => `.site.season-${id}` */
	scope: (id: string) => string;
	/** the selector that means "dark mode is on", e.g. 'html.dark' */
	night: string;
	/** pack colour role -> your CSS variable, e.g. { accent: '--brand' } */
	tokens: Record<string, string>;
	/** the effects' own look as CSS values: ink, accent, accent-ink, highlight, font, focus, glow, surface */
	ui?: Record<string, string>;
	/** where a set piece may stand (data-season-spot) */
	spots?: string[];
	/** data-season places the lights may wrap */
	places?: string[];
	/** true: you have a mascot a costume can go on; false: no mascot, a pack's costume is left out */
	mascot?: boolean;
	/** your own motion switch, as a selector on an ancestor (e.g. 'html[data-calm]'): lights and blinks rest under it, as for reduced motion */
	still?: string;
}

/** A season.json, checked; throws one error listing every problem. */
export function parsePack(raw: unknown): SeasonPack;
/** What the pack asks of the site that the site lacks; empty when it fits. */
export function checkContract(pack: SeasonPack, host: SeasonHost): string[];
/** A text from the pack's copy, or an error naming the missing key. */
export function packText(pack: SeasonPack, key: string): string;
/** A list of texts from the pack's copy, or an error naming the missing key. */
export function packList(pack: SeasonPack, key: string): string[];
/** The pack's colours as CSS, through the host's token map. */
export function packCss(pack: SeasonPack, host: SeasonHost): string;
/** The CSS-only effects (the light string, a set piece's day/night/blink). base ends in /. */
export function effectsCss(pack: SeasonPack, host: SeasonHost, base: string): string;
/** The whole <style> tag for a pack (colours + CSS-only effects), for server-rendered pages. */
export function seasonStyleTag(pack: SeasonPack, host: SeasonHost, base: string): string;
/** Fetch a pack by its folder URL (ending in /) or its season.json. */
export function loadPack(
	url: string,
	fetchFn?: (url: string) => Promise<{ ok: boolean; status: number; json(): Promise<unknown> }>
): Promise<{ pack: SeasonPack; base: string }>;
