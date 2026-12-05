<!--
  A season pack's CSS in <head> (PLAN_season_packs.md §5): its colours through the
  site's token map, the effects' own look, the light string and the set piece's
  day/night switch (css.js), rendered on the server so the first paint wears them.
  Safe to inline: parsePack lets only plain names, #hex colours and quote-free paths
  through, and the host object is the site's own code. In development it lists what
  the pack asks of the site that the site doesn't have (checkContract).
-->
<script lang="ts">
	import { checkContract, type SeasonHost, type SeasonPack } from './pack.js';
	import { seasonStyleTag } from './css.js';

	let { pack, host, base, dev = false }: { pack: SeasonPack; host: SeasonHost; base: string; dev?: boolean } = $props();
	// the tag is built in css.js: a style tag written in this file would be rewritten by
	// Svelte preprocessors on some builds and not others (a hydration mismatch)
	const tag = $derived(seasonStyleTag(pack, host, base));

	$effect(() => {
		if (!dev) return;
		for (const problem of checkContract(pack, host)) console.warn(`season pack "${pack.id}": ${problem}`);
	});
</script>

<svelte:head>
	{@html tag}
</svelte:head>
