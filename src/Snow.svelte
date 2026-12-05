<!--
  Snow in three depths (PLAN_season_packs.md §5): three tiled layers of flakes falling
  at three speeds, over the page and never in the way (no pointer). The layer that
  mounts it leaves it out for reduced motion.
-->
<div class="season-layer" aria-hidden="true">
	<div class="snow s1"></div>
	<div class="snow s2"></div>
	<div class="snow s3"></div>
</div>

<style>
	.season-layer {
		position: fixed;
		inset: 0;
		z-index: 45;
		pointer-events: none;
		overflow: hidden;
	}

	/* ── snow: three tiled flake layers falling at three speeds ── */
	.snow {
		position: absolute;
		inset: -20vh 0 0;
		background-repeat: repeat;
		animation: jul-fall linear infinite;
		will-change: background-position;
	}
	.s1 {
		background-image:
			radial-gradient(circle at 20% 30%, #fff 0 2px, transparent 2.6px),
			radial-gradient(circle at 70% 80%, #fff 0 1.6px, transparent 2.2px);
		background-size: 180px 180px;
		opacity: 0.9;
		animation-duration: 16s;
		filter: drop-shadow(0 0 1px #7a95a8);
	}
	.s2 {
		background-image:
			radial-gradient(circle at 40% 60%, #fff 0 3px, transparent 3.6px),
			radial-gradient(circle at 85% 15%, #fff 0 2.4px, transparent 3px);
		background-size: 260px 260px;
		opacity: 0.85;
		animation-duration: 11s;
		filter: drop-shadow(0 0 1.5px #6d8799);
	}
	.s3 {
		background-image: radial-gradient(circle at 50% 50%, #fff 0 4.5px, transparent 5.2px);
		background-size: 420px 380px;
		opacity: 0.8;
		animation-duration: 7.5s;
		filter: blur(0.6px) drop-shadow(0 0 2px #5f7a8c);
	}
	@keyframes jul-fall {
		from {
			background-position: 0 0;
		}
		to {
			background-position: 60px 760px;
		}
	}
</style>
