<!--
  The ride (PLAN_season_packs.md §5): now and then the pack's sprite (the pulka chimp)
  comes down a slope from the left, hopping, shouting, and crashes off the right edge
  with the pack's crash word. First ride after effects.ride.first seconds, then every
  effects.ride.every; none while the tab is hidden. The layer that mounts it leaves it
  out for reduced motion.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import type { RideEffect } from './pack.js';

	let { settings, base }: { settings: RideEffect; base: string } = $props();

	let ride = $state(0);
	let riding = $state(false);

	function startRide() {
		if (riding || document.hidden) return;
		ride += 1;
		riding = true;
	}

	onMount(() => {
		const first = window.setTimeout(startRide, settings.first * 1000);
		const rides = window.setInterval(startRide, settings.every * 1000);
		return () => {
			window.clearTimeout(first);
			window.clearInterval(rides);
		};
	});
</script>

<div class="season-layer" aria-hidden="true">
	{#if riding}
		{#key ride}
			<div class="ride" onanimationend={(e) => e.target === e.currentTarget && (riding = false)}>
				<div class="hop">
					<span class="shout">{settings.shout}</span>
					<img class="sprite" src="{base}{settings.sprite}" alt="" />
				</div>
			</div>
			<span class="ploff">{settings.crash}</span>
		{/key}
	{/if}
</div>

<style>
	.season-layer {
		position: fixed;
		inset: 0;
		z-index: 45;
		pointer-events: none;
		overflow: hidden;
	}

	/* ── the pulka ride: down a slope from left to right, hops, then a crash ── */
	.ride {
		position: absolute;
		left: 0;
		top: 0;
		width: clamp(150px, 16vw, 240px);
		animation: season-ride 5.4s cubic-bezier(0.45, 0.05, 0.75, 1) forwards;
	}
	.hop {
		position: relative;
		animation: jul-hop 0.9s ease-in-out infinite;
	}
	@keyframes season-ride {
		0% {
			transform: translate(-30vw, 52vh) rotate(9deg);
		}
		70% {
			transform: translate(68vw, 80vh) rotate(11deg);
		}
		78% {
			transform: translate(80vw, 74vh) rotate(-28deg);
		}
		86% {
			transform: translate(88vw, 66vh) rotate(-200deg);
		}
		94% {
			transform: translate(92vw, 82vh) rotate(-380deg) scale(0.9);
			opacity: 1;
		}
		100% {
			transform: translate(94vw, 92vh) rotate(-420deg) scale(0.7);
			opacity: 0;
		}
	}
	@keyframes jul-hop {
		0%,
		100% {
			translate: 0 0;
		}
		45% {
			translate: 0 -14px;
		}
		60% {
			translate: 0 2px;
		}
	}
	.shout {
		position: absolute;
		left: 40%;
		top: -34px;
		padding: 2px 10px 0;
		font-family: var(--season-ui-font);
		font-size: clamp(18px, 1.8vw, 26px);
		letter-spacing: 0.06em;
		color: var(--season-ui-ink);
		background: #fff;
		border: 3px solid var(--season-ui-ink);
		box-shadow: 3px 3px 0 var(--season-ui-accent);
		transform: rotate(-8deg);
		white-space: nowrap;
	}
	.ploff {
		position: absolute;
		left: 84vw;
		top: 70vh;
		font-family: var(--season-ui-font);
		font-size: clamp(34px, 4vw, 64px);
		color: var(--season-ui-highlight);
		-webkit-text-stroke: 2px var(--season-ui-ink);
		text-shadow: 4px 4px 0 var(--season-ui-ink);
		opacity: 0;
		animation: jul-ploff 1.4s 4.15s cubic-bezier(0.3, 1.7, 0.5, 1) forwards;
	}
	@keyframes jul-ploff {
		0% {
			opacity: 0;
			transform: scale(0.3) rotate(-20deg);
		}
		25% {
			opacity: 1;
			transform: scale(1.15) rotate(8deg);
		}
		80% {
			opacity: 1;
			transform: scale(1) rotate(4deg);
		}
		100% {
			opacity: 0;
			transform: scale(1.1) rotate(4deg) translateY(-20px);
		}
	}
	.sprite {
		display: block;
		width: 100%;
		height: auto;
	}
</style>
