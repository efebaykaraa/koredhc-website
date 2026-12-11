<script>
  import { Canvas } from '@threlte/core';
  import Scene from './Scene.svelte';
  let ready = $state(false);
</script>

<div class="model" aria-hidden="true">
  <img src="./hero-model.webp" alt="" class:hide={ready} />
  <Canvas><Scene onready={() => (ready = true)} /></Canvas>
</div>

<style>
  .model { position: relative; aspect-ratio: 1; width: min(100%, 34rem); margin-inline: auto; }
  .model > :global(div:last-child), .model :global(canvas) { position: absolute; inset: 0; }
  img { position: absolute; inset: 0; width: 100%; transition: opacity .6s; }
  img.hide { opacity: 0; }
</style>
