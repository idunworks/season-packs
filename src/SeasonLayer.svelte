<!--
  A season pack's moving parts over the page (PLAN_season_packs.md §5): snow, the ride
  and the throws, each only when the pack turns it on. Reduced motion: no snow and no
  ride; throws stay, untimed, as the button's own (Throw). `still` is the site's own motion
  switch (a "calm" toggle): the same as reduced motion while it is on. Mount it once, inside
  the element the pack's scope selector names, so the --season-ui-* look reaches it.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import Snow from './Snow.svelte';
	import Ride from './Ride.svelte';
	import Throw from './Throw.svelte';
	import type { SeasonPack } from './pack.js';

	let { pack, base, still: siteStill = false }: { pack: SeasonPack; base: string; still?: boolean } =
		$props();

	let reduced = $state(false);
	let ready = $state(false);
	onMount(() => {
		reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;
		ready = true;
	});
	const still = $derived(reduced || siteStill);
</script>

{#if pack.effects.snow && ready && !still}
	<Snow />
{/if}
{#if pack.effects.ride && ready && !still}
	<Ride settings={pack.effects.ride} {base} />
{/if}
{#if pack.effects.throw}
	{#key still}
		<Throw settings={pack.effects.throw} {base} {still} />
	{/key}
{/if}
