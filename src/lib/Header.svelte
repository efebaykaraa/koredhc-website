<script>
  import { readerUrl } from './data.js';

  let { reading = false } = $props();
  let homeHref = $derived(reading ? '../' : '#top');
</script>

<header class="top" id="top">
  <div class="wrap flex min-h-[5.2rem] flex-wrap items-center justify-between gap-4 py-[11px]">
    <a class="word" href={homeHref}><span class="star" aria-hidden="true"></span>KORE DHC <small>OKUMA DOSYASI</small></a>
    <nav class="flex flex-wrap gap-x-[1.6rem] gap-y-2 text-[.9rem] font-semibold" aria-label="Ana menü">
      <a href={homeHref}>Ana sayfa</a>
      <a href={reading ? '../#dosyalar' : '#dosyalar'}>Klasörler</a>
      <a href={reading ? './' : readerUrl}>Okuyucu</a>
    </nav>
  </div>
</header>

<style>
  /* bayrak şeridi: mavi · beyaz · KIRMIZI · beyaz · mavi */
  .top { color: #fff; background: linear-gradient(var(--blue) 0 8px, #fff 8px 11px, var(--red) 11px calc(100% - 11px), #fff calc(100% - 11px) calc(100% - 8px), var(--blue) calc(100% - 8px)); }
  .word { display: inline-flex; align-items: center; gap: .7rem; text-decoration: none; font: 800 1.6rem var(--display); letter-spacing: .07em; }
  .word small { font: 600 .68rem var(--sans); letter-spacing: .16em; padding-left: .7rem; border-left: 1px solid rgba(255,255,255,.55); }
  .star { width: 2rem; aspect-ratio: 1; border-radius: 50%; background: #fff; display: grid; place-items: center; }
  .star::before { content: ''; width: 96%; aspect-ratio: 1; background: var(--red); clip-path: polygon(50% 0,61.8% 33.8%,97.6% 34.5%,69% 56.2%,79.4% 90.5%,50% 70%,20.6% 90.5%,31% 56.2%,2.4% 34.5%,38.2% 33.8%); }
  nav a { text-decoration: none; } nav a:hover { color: var(--gold); }
  nav a:focus-visible { color: var(--gold); }
</style>
