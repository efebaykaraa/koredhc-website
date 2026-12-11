<script>
  import { onMount, tick } from 'svelte';
  import { DOC_URL, folders } from './data.js';
  import { renderDocument } from './markdown.js';

  const documents = folders.flatMap((folder) => folder.items.map((item) => ({ ...item, folder })));
  const homeUrl = import.meta.env.BASE_URL;

  function selectionFromHash() {
    return documents.find((item) => item.hash === window.location.hash) ?? documents[0];
  }

  let active = $state.raw(selectionFromHash());
  let article = $state();
  let content = $derived(renderDocument(active.path));

  onMount(() => {
    async function selectFromHash() {
      const next = selectionFromHash();
      if (next === active) return;

      active = next;
      await tick();
      if (!article || selectionFromHash() !== next) return;
      article.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: 'instant' });
    }

    window.addEventListener('hashchange', selectFromHash);
    return () => window.removeEventListener('hashchange', selectFromHash);
  });
</script>

<svelte:head>
  <title>{active.title} · Kore DHC</title>
</svelte:head>

<header class="top">
  <div class="wrap reader-top">
    <a class="word" href={homeUrl}><span class="star" aria-hidden="true"></span>KORE DHC <small>OKUMA DOSYASI</small></a>
  </div>
</header>

<main class="reading-page">
  <div class="reading-tools">
    <div class="reading-links">
      <a href={`${homeUrl}#dosyalar`}>← Klasörlere dön</a>
      <a href={DOC_URL}>Kaynak belge</a>
    </div>
    <nav aria-label={active.folder.title}>
      <p>{active.folder.title}</p>
      <ul>
        {#each active.folder.items as item}
          <li><a href={item.hash} aria-current={active.path === item.path ? 'location' : undefined}>{item.title}</a></li>
        {/each}
      </ul>
    </nav>
  </div>

  <article bind:this={article} tabindex="-1" aria-label={active.title}>
    {#await content}
      <p role="status">Metin yükleniyor…</p>
    {:then html}
      {@html html}
    {:catch}
      <p role="status">Metin yüklenemedi. Sayfayı yenileyip tekrar dene.</p>
    {/await}
  </article>
</main>

<style>
  .reader-top { min-height: 4.8rem; display: flex; align-items: center; padding-block: 11px; }
  .reading-page { min-height: calc(100dvh - 4.8rem); padding: 0 clamp(1rem, 4vw, 3rem) clamp(2.5rem, 7vw, 6rem); }
  .reading-tools, article { width: min(100%, 54rem); margin-inline: auto; }
  .reading-tools { padding-block: clamp(1.1rem, 4vw, 2.25rem); border-bottom: 1px solid color-mix(in srgb, var(--ink) 22%, transparent); }
  .reading-links { display: flex; justify-content: space-between; flex-wrap: wrap; gap: .5rem 1.5rem; margin-bottom: 1.25rem; font-size: .9rem; }
  .reading-links a, article :global(a) { text-decoration-color: var(--red); text-underline-offset: .2em; }
  .reading-tools nav p { margin: 0 0 .4rem; font: 700 1.3rem/1.2 var(--display); }
  .reading-tools nav ul { display: flex; flex-wrap: wrap; gap: .4rem; list-style: none; margin: 0; padding: 0; }
  .reading-tools nav a { display: block; padding: .35rem .7rem; border-radius: 2px; font-size: .9rem; }
  .reading-tools nav a:hover, .reading-tools nav a[aria-current] { color: var(--ink); background: color-mix(in srgb, var(--red) 13%, var(--bg)); }
  .reading-tools nav a[aria-current] { box-shadow: inset 0 -2px var(--red); font-weight: 700; }
  article { padding-block-start: clamp(1.5rem, 5vw, 3rem); overflow-wrap: anywhere; font-size: clamp(1rem, 2vw, 1.125rem); line-height: 1.75; }
  article :global(h1) { margin: 0 0 1.25rem; color: inherit; font: 800 clamp(2.25rem, 6vw, 4.25rem)/1.05 var(--display); text-transform: none; }
  article :global(h2), article :global(h3), article :global(h4), article :global(h5), article :global(h6) { margin: 1.6em 0 .45em; line-height: 1.3; }
  article :global(img) { max-width: 100%; height: auto; vertical-align: middle; margin-block: .25rem; }
  article :global(blockquote) { margin-inline: 0; padding-inline-start: 1rem; border-inline-start: 3px solid var(--red); }
  article :global(pre), article :global(table) { display: block; max-width: 100%; overflow-x: auto; }
  article :global(th), article :global(td) { padding: .35rem .65rem; border-bottom: 1px solid color-mix(in srgb, var(--ink) 24%, transparent); }
</style>
