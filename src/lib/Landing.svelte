<script>
  import { onMount } from 'svelte';
  import Hero3D from './Hero3D.svelte';
  import FolderStage from './FolderStage.svelte';

  let gridReady = $state(false);
  let glow = $state(100);
  let distortion = $state(50);
  let Grid = $state();
  let foldersSection;

  onMount(() => {
    let disposed = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;

      observer.disconnect();
      import('./FolderGrid.svelte').then(({ default: component }) => {
        if (!disposed) Grid = component;
      }).catch(() => {}); // The CSS grid remains visible without WebGL.
    }, { rootMargin: '120px' });
    observer.observe(foldersSection);

    return () => {
      disposed = true;
      observer.disconnect();
    };
  });
</script>

<main>
  <section class="hero mx-auto grid min-h-[33rem] w-[min(100%_-_2.5rem,86rem)] grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] items-center gap-8 py-14">
    <div class="hero-copy">
      <p class="eyebrow">Kaynaklı okuma arşivi</p>
      <h1>Kore Demokratik<br />Halk Cumhuriyeti</h1>
      <p class="lead mt-0 mb-[1.6rem] max-w-[38rem] text-[1.1rem]">Kore DHC hakkında batı propogandasından başka kaynağa erişimin imkânsız olduğu bir dünya için hazırlanmış, kaynaklarla desteklenmiş Kore arşivi.</p>
      <a class="btn" href="#dosyalar">Klasörleri aç ↓</a>
    </div>
    <div class="hero-art"><Hero3D /></div>
  </section>

  <section class="bg-deep text-white" id="dosyalar" bind:this={foldersSection}>
    <div class="flagrule"></div>
    <div class="folder-content relative">
      {#if Grid}
        <Grid bind:ready={gridReady} glowIntensity={glow / 100} distortionIntensity={distortion / 100} />
      {/if}
      <div class="wrap relative flex flex-wrap items-center justify-between gap-2 pt-8">
        <h2 class="text-[clamp(1.8rem,3.5vw,2.6rem)] tracking-[.02em] uppercase">Konu klasörleri</h2>
        {#if import.meta.env.DEV && gridReady}
          <details class="grid-settings relative z-1 ms-auto flex-none">
            <summary>Izgara ayarları <span class="italic">(geliştirme modu)</span></summary>
            <div class="grid-controls">
              <label>
                Parlama <span aria-hidden="true">%{glow}</span>
                <input type="range" min="0" max="200" step="5" bind:value={glow} aria-valuetext={`Yüzde ${glow}`} />
              </label>
              <label>
                Bozulma <span aria-hidden="true">%{distortion}</span>
                <input type="range" min="0" max="200" step="5" bind:value={distortion} aria-valuetext={`Yüzde ${distortion}`} />
              </label>
            </div>
          </details>
        {/if}
      </div>
      <FolderStage />
    </div>
  </section>
</main>

<style>
  .hero { position: relative; isolation: isolate; }
  @media (orientation: portrait) {
    .hero { grid-template-columns: minmax(0, 1fr); }
    .hero-copy { position: relative; z-index: 1; }
    .hero-art { position: absolute; inset: 50% 0 auto; width: min(100%, 34rem); margin-inline: auto;
      transform: translateY(-50%); opacity: .24; filter: brightness(.65); pointer-events: none; }
  }

  summary { padding: .35rem .65rem; border: 1px solid #ffffff55; border-radius: 3px; cursor: pointer; font-size: .85rem; }
  summary:hover, summary:focus-visible { border-color: var(--gold); }
  .grid-controls { position: absolute; inset: calc(100% + .5rem) 0 auto auto; width: min(15rem, calc(100vw - 2.5rem));
    padding: .8rem 1rem; border: 1px solid #ffffff55; border-radius: 3px; background: var(--deep); box-shadow: 0 .5rem 1.5rem #0005; }
  label { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: .2rem .75rem; font-size: .85rem; }
  label + label { margin-top: .65rem; }
  label span { font-variant-numeric: tabular-nums; }
  input { grid-column: 1 / -1; width: 100%; margin: 0; accent-color: var(--gold); }
</style>
