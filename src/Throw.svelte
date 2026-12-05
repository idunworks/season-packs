<!--
  Throws (PLAN_season_packs.md §5): the pack's sprite (a lovikavante) pops up from the
  bottom edge and throws a ball that splats on the glass with the pack's splat word,
  every effects.throw.every seconds while the tab is visible, and on demand from a
  sticker button (the only thing in the layers that takes the pointer). With reduced
  motion (`still`) nothing is timed, and the button's ball just lands, no flight.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import type { ThrowEffect } from './pack.js';

	let { settings, base, still = false }: { settings: ThrowEffect; base: string; still?: boolean } = $props();

	const SPLAT_FOR = 1900;
	const FLIGHT = 700;

	interface Throw {
		id: number;
		/** where the sprite pops up, vw */
		from: number;
		/** where the ball lands, vw / vh */
		x: number;
		y: number;
		landed: boolean;
		tilt: number;
	}

	let throws = $state<Throw[]>([]);
	let nextId = 0;

	const rand = (lo: number, hi: number) => lo + Math.random() * (hi - lo);

	function land(id: number) {
		throws = throws.map((t) => (t.id === id ? { ...t, landed: true } : t));
		window.setTimeout(() => (throws = throws.filter((t) => t.id !== id)), SPLAT_FOR);
	}

	function throwBall() {
		const t: Throw = {
			id: nextId++,
			from: rand(8, 92),
			x: rand(12, 86),
			y: rand(18, 70),
			landed: false,
			tilt: rand(-30, 30)
		};
		throws = [...throws.slice(-4), t];
		window.setTimeout(() => land(t.id), still ? 0 : FLIGHT);
	}

	onMount(() => {
		if (still) return;
		const balls = window.setInterval(() => {
			if (!document.hidden) throwBall();
		}, settings.every * 1000);
		return () => window.clearInterval(balls);
	});
</script>

<div class="season-layer" aria-hidden="true">
	{#each throws as t (t.id)}
		{#if !t.landed}
			<span class="mitten" style="left:{t.from}vw; --sprite: url('{base}{settings.sprite}')"></span>
			<span class="fly" style="--x0:{t.from}vw; --x:{t.x}vw; --y:{t.y}vh">
				<span class="ball"></span>
			</span>
		{:else}
			<span class="splat" style="left:{t.x}vw; top:{t.y}vh; --r:{t.tilt}deg">
				<svg viewBox="0 0 120 100">
					<path
						fill="#fbf7ee"
						stroke="#141114"
						stroke-width="4"
						stroke-linejoin="round"
						d="M60 12 C70 26 84 8 90 24 C108 20 104 40 116 46 C104 54 114 70 96 72 C98 88 80 82 72 94 C64 82 50 96 44 82 C28 90 28 72 12 72 C22 60 2 50 16 42 C8 28 26 26 30 16 C40 24 48 4 60 12 Z"
					/>
					<circle cx="20" cy="18" r="5" fill="#fbf7ee" stroke="#141114" stroke-width="3" />
					<circle cx="108" cy="86" r="6" fill="#fbf7ee" stroke="#141114" stroke-width="3" />
				</svg>
				<b>{settings.splat}</b>
			</span>
		{/if}
	{/each}
</div>

<button type="button" class="season-throw" aria-label="{settings.button} {settings.label}" onclick={throwBall}>
	<span class="ball-ico" aria-hidden="true"></span>{settings.button}
</button>

<style>
	.season-layer {
		position: fixed;
		inset: 0;
		z-index: 45;
		pointer-events: none;
		overflow: hidden;
	}

	/* ── snowballs ── */
	.mitten {
		position: absolute;
		bottom: -10px;
		width: 74px;
		height: 96px;
		margin-left: -37px;
		background: var(--sprite) center / contain no-repeat;
		animation: jul-pop 0.7s ease-out forwards;
	}
	@keyframes jul-pop {
		0% {
			transform: translateY(100%) rotate(-10deg);
		}
		40% {
			transform: translateY(0) rotate(-24deg);
		}
		70% {
			transform: translateY(-6px) rotate(26deg);
		}
		100% {
			transform: translateY(100%) rotate(10deg);
		}
	}
	.fly {
		position: absolute;
		left: 0;
		top: 0;
		animation: jul-fly-x 0.7s linear forwards;
	}
	.ball {
		display: block;
		width: 34px;
		height: 34px;
		margin: -17px 0 0 -17px;
		border-radius: 50%;
		background: radial-gradient(circle at 35% 30%, #fff 0 30%, #e3ecf1 60%, #b9c9d4 100%);
		border: 3px solid var(--season-ui-ink);
		animation: jul-fly-y 0.7s forwards;
	}
	@keyframes jul-fly-x {
		from {
			transform: translateX(var(--x0));
		}
		to {
			transform: translateX(var(--x));
		}
	}
	@keyframes jul-fly-y {
		0% {
			transform: translateY(100vh) scale(0.8);
			animation-timing-function: cubic-bezier(0.2, 0.7, 0.4, 1);
		}
		55% {
			transform: translateY(calc(var(--y) - 16vh)) scale(1.3);
			animation-timing-function: cubic-bezier(0.6, 0, 0.8, 0.4);
		}
		100% {
			transform: translateY(var(--y)) scale(1.6);
		}
	}
	.splat {
		position: absolute;
		width: clamp(110px, 11vw, 160px);
		translate: -50% -50%;
		rotate: var(--r);
		animation: jul-splat 1.9s ease-out forwards;
	}
	.splat svg {
		display: block;
		width: 100%;
		height: auto;
	}
	.splat b {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		font-family: var(--season-ui-font);
		font-weight: 400;
		font-size: clamp(18px, 1.8vw, 26px);
		letter-spacing: 0.05em;
		color: var(--season-ui-accent-ink);
	}
	@keyframes jul-splat {
		0% {
			transform: scale(0.2);
		}
		12% {
			transform: scale(1.15);
		}
		22% {
			transform: scale(1);
			opacity: 1;
		}
		75% {
			opacity: 1;
			transform: translateY(10px) scaleY(1.04);
		}
		100% {
			opacity: 0;
			transform: translateY(40px) scaleY(1.12);
		}
	}

	/* ── the sticker that throws one ── */
	.season-throw {
		position: fixed;
		right: clamp(10px, 2vw, 24px);
		bottom: clamp(10px, 2vw, 24px);
		z-index: 56;
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 8px 14px 6px;
		font-family: var(--season-ui-font);
		font-size: 19px;
		letter-spacing: 0.06em;
		color: var(--season-ui-ink);
		background: var(--season-ui-surface, #fbf7ee);
		border: 3px solid var(--season-ui-ink);
		box-shadow: 4px 4px 0 var(--season-ui-accent);
		transform: rotate(-4deg);
		cursor: pointer;
		transition: transform 0.18s cubic-bezier(0.3, 1.6, 0.5, 1);
	}
	.season-throw:hover {
		transform: rotate(2deg) scale(1.06);
	}
	.season-throw:active {
		transform: rotate(0) scale(0.95);
	}
	.season-throw:focus-visible {
		outline: 4px solid var(--season-ui-focus);
		outline-offset: 3px;
	}
	.ball-ico {
		width: 18px;
		height: 18px;
		border-radius: 50%;
		background: radial-gradient(circle at 35% 30%, #fff 0 30%, #cfdbe2 100%);
		border: 2px solid var(--season-ui-ink);
	}

	@media (prefers-reduced-motion: reduce) {
		.splat {
			animation: none;
		}
	}
</style>
