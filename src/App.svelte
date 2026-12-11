<script>
  import Hero3D from './lib/Hero3D.svelte';
  import FolderStage from './lib/FolderStage.svelte';
  import FolderGrid from './lib/FolderGrid.svelte';
  import MarkdownReader from './lib/MarkdownReader.svelte';

  let gridReady = $state(false);
  let glow = $state(100);
  let distortion = $state(50);
</script>

<header class="top">
  <div class="wrap flex min-h-[5.2rem] flex-wrap items-center justify-between gap-4 py-[11px]">
    <a class="word" href="#top"><span class="star"></span>KORE DHC <small>OKUMA DOSYASI</small></a>
    <nav class="flex gap-[1.6rem] text-[.9rem] font-semibold"><a href="#top">Ana sayfa</a><a href="#dosyalar">Klasörler</a><a href="#okuyucu">Okuyucu</a></nav>
  </div>
</header>

<main id="top">
  <section class="hero mx-auto grid min-h-[33rem] w-[min(100%_-_2.5rem,86rem)] grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] items-center gap-8 py-14 [@media(max-width:800px)]:grid-cols-1">
    <div>
      <p class="eyebrow">Kaynaklı okuma arşivi</p>
      <h1>Kore Demokratik<br />Halk Cumhuriyeti</h1>
      <p class="lead mt-0 mb-[1.6rem] max-w-[38rem] text-[1.1rem]">Kore DHC hakkında batı propogandasından başka kaynağa erişimin imkânsız olduğu bir dünya için hazırlanmış, kaynaklarla desteklenmiş Kore arşivi.</p>
      <a class="btn" href="#dosyalar">Klasörleri aç ↓</a>
    </div>
    <Hero3D />
  </section>

  <section class="bg-deep text-white" id="dosyalar">
    <div class="flagrule"></div>
    <div class="folder-content relative">
      <FolderGrid bind:ready={gridReady} glowIntensity={glow / 100} distortionIntensity={distortion / 100} />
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
  <MarkdownReader />
</main>

<style>
  summary { padding: .35rem .65rem; border: 1px solid #ffffff55; border-radius: 3px; cursor: pointer; font-size: .85rem; }
  summary:hover, summary:focus-visible { border-color: var(--gold); }
  .grid-controls { position: absolute; inset: calc(100% + .5rem) 0 auto auto; width: min(15rem, calc(100vw - 2.5rem));
    padding: .8rem 1rem; border: 1px solid #ffffff55; border-radius: 3px; background: var(--deep); box-shadow: 0 .5rem 1.5rem #0005; }
  label { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: .2rem .75rem; font-size: .85rem; }
  label + label { margin-top: .65rem; }
  label span { font-variant-numeric: tabular-nums; }
  input { grid-column: 1 / -1; width: 100%; margin: 0; accent-color: var(--gold); }
</style>
