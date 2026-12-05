// Fetching a pack by URL (PLAN_season_packs.md §5): a site that keeps its packs as
// files reads one with loadPack('/seasons/jul/'), checked by parsePack, with the base
// URL its images are found under. A site that imports the JSON at build time (as
// idunworks does) calls parsePack itself and knows its base.
import { parsePack } from './pack.js';

/**
 * @param {string} url  the pack's folder (ending in /) or its season.json
 * @param {(url: string) => Promise<{ ok: boolean, status: number, json(): Promise<unknown> }>} [fetchFn]
 * @returns {Promise<{ pack: import('./pack.js').SeasonPack, base: string }>}
 */
export async function loadPack(url, fetchFn = fetch) {
	const file = url.endsWith('/') ? `${url}season.json` : url;
	const res = await fetchFn(file);
	if (!res.ok) throw new Error(`season pack: ${file} answered ${res.status}`);
	return { pack: parsePack(await res.json()), base: file.slice(0, file.lastIndexOf('/') + 1) };
}
