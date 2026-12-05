<!--
  A season pack's moving parts over the page (PLAN_season_packs.md §5): snow, the ride
  and the throws, each only when the pack turns it on. Reduced motion: no snow and no
  ride; throws stay, untimed, as the button's own (Throw). Mount it once, inside the
  element the pack's scope selector names, so the --season-ui-* look reaches it.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import Snow from './Snow.svelte';
	import Ride from './Ride.svelte';
	import Throw from './Throw.svelte';
	import type { SeasonPack } from './pack.js';

	let { pack, base }: { pack: SeasonPack; base: string } = $props();

	let still = $state(false);
	let ready = $state(false);
	onMount(() => {
		still = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;
		ready = true;
	});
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
