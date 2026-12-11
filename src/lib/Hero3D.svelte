<script>
  import { onMount } from 'svelte';

  let ready = $state(false);
  let Canvas = $state();
  let poster;

  onMount(() => {
    let disposed = false;
    let frame;
    let idle;

    function loadCanvas() {
      import('./HeroCanvas.svelte').then(({ default: component }) => {
        if (!disposed) Canvas = component;
      }).catch(() => {}); // Keep the poster if the 3D chunk is unavailable.
    }

    poster.decode().catch(() => {}).then(() => {
      if (disposed) return;
      // Let the poster paint before loading the renderer and texture maps.
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          if (window.requestIdleCallback) idle = window.requestIdleCallback(loadCanvas, { timeout: 1000 });
          else loadCanvas();
        });
      });
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      if (idle !== undefined) window.cancelIdleCallback(idle);
    };
  });
</script>

<div class="model" aria-hidden="true">
  <img bind:this={poster} src="./hero-model-544.webp"
    srcset="./hero-model-360.webp 360w, ./hero-model-544.webp 544w, ./hero-model.webp 720w"
    sizes="(orientation: portrait) min(calc(100vw - 2.5rem), 34rem), min(calc((100vw - 4.5rem) / 2.3), 34rem)"
    width="720" height="720" fetchpriority="high" alt="" class:hide={ready} />
  {#if Canvas}
    <Canvas onready={() => (ready = true)} />
  {/if}
</div>

<style>
  .model { position: relative; aspect-ratio: 1; width: min(100%, 34rem); margin-inline: auto; }
  .model > :global(div:last-child), .model :global(canvas) { position: absolute; inset: 0; }
  img { position: absolute; inset: 0; width: 100%; height: auto; transition: opacity .6s; }
  img.hide { opacity: 0; }
</style>
