<!--
  Snow (PLAN_season_packs.md §5): a still blanket of flakes in three depths, and a few
  single flakes falling through it. Over the page and never in the way (no pointer). The
  layer that mounts it leaves it out for reduced motion.

  Light on a slow machine (0.1.5): the blanket is painted once and never moves, and only
  the six falling flakes animate, by transform alone, so the browser moves them on the
  GPU without repainting the page. Until 0.1.4 the three full-screen layers themselves fell
  (background-position, with a blur and drop shadows), which repainted the whole screen
  every frame and stuttered on weaker computers.
-->
<script lang="ts">
	/** The falling flakes: where they start across the screen, their size, how long a
	 *  fall takes, when they start, and how far they drift sideways. Fixed, so the
	 *  snow looks the same on every visit. */
	const FALLING = [
		{ left: 8, size: 7, fall: 13, delay: -2, drift: 40 },
		{ left: 23, size: 5, fall: 17, delay: -9, drift: -30 },
		{ left: 41, size: 9, fall: 11, delay: -5, drift: 50 },
		{ left: 58, size: 6, fall: 15, delay: -12, drift: -45 },
		{ left: 74, size: 8, fall: 12, delay: -7, drift: 35 },
		{ left: 90, size: 5, fall: 18, delay: -14, drift: -25 }
	];
</script>

<div class="season-layer" aria-hidden="true">
	<div class="snow s1"></div>
	<div class="snow s2"></div>
	<div class="snow s3"></div>
	{#each FALLING as flake, i (i)}
		<span
			class="flake"
			style="left: {flake.left}%; --size: {flake.size}px; --drift: {flake.drift}px; animation-duration: {flake.fall}s; animation-delay: {flake.delay}s"
		></span>
	{/each}
</div>

<style>
	.season-layer {
		position: fixed;
		inset: 0;
		z-index: 45;
		pointer-events: none;
		overflow: hidden;
	}

	/* ── the still blanket: three tiled flake layers, painted once ── */
	.snow {
		position: absolute;
		inset: 0;
		background-repeat: repeat;
	}
	.s1 {
		background-image:
			radial-gradient(circle at 20% 30%, #fff 0 2px, transparent 2.6px),
			radial-gradient(circle at 70% 80%, #fff 0 1.6px, transparent 2.2px);
		background-size: 180px 180px;
		opacity: 0.9;
		filter: drop-shadow(0 0 1px #7a95a8);
	}
	.s2 {
		background-image:
			radial-gradient(circle at 40% 60%, #fff 0 3px, transparent 3.6px),
			radial-gradient(circle at 85% 15%, #fff 0 2.4px, transparent 3px);
		background-size: 260px 260px;
		background-position: 37px 91px;
		opacity: 0.85;
		filter: drop-shadow(0 0 1.5px #6d8799);
	}
	.s3 {
		background-image: radial-gradient(circle at 50% 50%, #fff 0 4.5px, transparent 5.2px);
		background-size: 420px 380px;
		background-position: 150px 40px;
		opacity: 0.8;
		filter: drop-shadow(0 0 2px #5f7a8c);
	}

	/* ── a few single flakes falling: transform only, each its own GPU layer ── */
	.flake {
		position: absolute;
		top: 0;
		width: var(--size);
		height: var(--size);
		border-radius: 50%;
		/* a soft edge and a cool rim drawn in, instead of a filter */
		background: radial-gradient(circle, #fff 55%, rgb(122 149 168 / 0.6) 72%, transparent 75%);
		opacity: 0.95;
		animation: season-flake-fall linear infinite;
		will-change: transform;
	}
	@keyframes season-flake-fall {
		from {
			transform: translate3d(0, -5vh, 0);
		}
		50% {
			transform: translate3d(var(--drift), 50vh, 0);
		}
		to {
			transform: translate3d(0, 105vh, 0);
		}
	}
</style>
