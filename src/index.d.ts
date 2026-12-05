// Types for the package: everything in index.node.d.ts, plus the Svelte components.
import type { Component } from 'svelte';
import type { RideEffect, SeasonHost, SeasonPack, ThrowEffect, TreeEffect } from './index.node.js';

export * from './index.node.js';

/** The pack's CSS in <head>: colours, the effects' look, lights, set piece switch. */
export const SeasonStyle: Component<{ pack: SeasonPack; host: SeasonHost; base: string; dev?: boolean }>;
/** The moving parts (snow, ride, throws), each only when the pack turns it on. */
export const SeasonLayer: Component<{ pack: SeasonPack; base: string; still?: boolean }>;
/** A set piece (a tree) on a spot, with its night picture and blink. */
export const SetPiece: Component<{ settings: TreeEffect; base: string }>;
export const Snow: Component<Record<string, never>>;
export const Ride: Component<{ settings: RideEffect; base: string }>;
export const Throw: Component<{ settings: ThrowEffect; base: string; still?: boolean }>;
