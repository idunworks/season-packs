<!--
  A pack's set piece (the julgran) on a spot the site marked: its picture, and when the
  pack has them, a night picture that css.js swaps in under the site's night selector,
  and a blink frame laid over it every other beat (stopped for reduced motion).
  Decorative: the site places it on an aria-hidden wall.
-->
<script lang="ts">
	import type { TreeEffect } from './pack.js';

	let { settings, base }: { settings: TreeEffect; base: string } = $props();
</script>

<span class="season-piece">
	<img data-season-show="day" src="{base}{settings.sprite}" alt="" />
	{#if settings.night}
		<img data-season-show="night" src="{base}{settings.night}" alt="" />
		{#if settings.blink}
			<img class="blink" data-season-show="blink" src="{base}{settings.blink}" alt="" />
		{/if}
	{/if}
</span>

<style>
	.season-piece {
		position: relative;
		display: block;
	}
	img {
		display: block;
		width: 100%;
		height: auto;
	}
	.blink {
		position: absolute;
		inset: 0;
	}
</style>
