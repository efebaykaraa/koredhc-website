<script>
  import { onMount, tick } from 'svelte';
  import { DOC_URL, folders } from './data.js';
  import { renderDocument } from './markdown.js';

  const documents = folders.flatMap((folder) => folder.items);
  let active = $state(documents[0]);
  let article = $state();
  let content = $derived(renderDocument(active.path));

  onMount(() => {
    async function selectFromHash() {
      const document = documents.find((item) => item.href === window.location.hash);
      if (!document) return;

      active = document;
      await tick();
      if (!article || document.href !== window.location.hash) return;
      article.focus({ preventScroll: true });
      article.scrollIntoView({ block: 'start' });
    }

    window.addEventListener('hashchange', selectFromHash);
    selectFromHash();
    return () => window.removeEventListener('hashchange', selectFromHash);
  });
</script>

<section class="reader wrap" id="okuyucu" aria-labelledby="reader-title">
  <div class="reader-header">
    <h2 id="reader-title">Okuyucu</h2>
    <a href={DOC_URL}>Kaynak belge</a>
  </div>

  <div class="reader-layout">
    <nav class="contents" id="okuma-dosyalari" aria-label="Okuma dosyaları">
      {#each folders as folder}
        <h3>{folder.title}</h3>
        <ul>
          {#each folder.items as item}
            <li><a href={item.href} aria-current={active.path === item.path ? 'location' : undefined}>{item.title}</a></li>
          {/each}
        </ul>
      {/each}
    </nav>

    <article id={active.href.slice(1)} bind:this={article} tabindex="-1" aria-label={active.title}>
      <a class="contents-link" href="#okuma-dosyalari">↑ Okuma dosyaları</a>
      {#await content}
        <p role="status">Metin yükleniyor…</p>
      {:then html}
        {@html html}
      {:catch}
        <p role="status">Metin yüklenemedi. Sayfayı yenileyip tekrar dene.</p>
      {/await}
    </article>
  </div>
</section>

<style>
  .reader { padding-block: clamp(2.5rem, 6vw, 5rem); }
  .reader-header { display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; gap: .7rem 1.5rem; margin-bottom: 1.6rem; }
  .reader-header h2 { font-size: clamp(2.4rem, 5vw, 4rem); }
  .reader-header a { font-size: .9rem; text-underline-offset: .2em; }
  .reader-layout { display: grid; grid-template-columns: minmax(12rem, 15rem) minmax(0, 1fr); gap: clamp(1rem, 4vw, 3rem); align-items: start; }
  .contents { border-top: 3px solid var(--red); padding: 1rem .25rem; }
  .contents h3 { margin: 0 0 .35rem; font: 700 1.25rem/1.2 var(--display); }
  .contents ul { list-style: none; margin: 0 0 1.1rem; padding: 0; }
  .contents a { display: block; padding: .35rem .55rem; border-inline-start: 3px solid transparent; border-radius: 2px; font-size: .9rem; }
  .contents a:hover, .contents a[aria-current] { color: var(--ink); background: color-mix(in srgb, var(--red) 13%, var(--bg)); }
  .contents a[aria-current] { border-color: var(--red); font-weight: 700; }
  .contents-link { display: none; }
  article { scroll-margin-top: 1rem; overflow-wrap: anywhere; border: 1px solid color-mix(in srgb, var(--ink) 18%, transparent); border-radius: 3px;
    padding: clamp(1rem, 4vw, 2.5rem); background: color-mix(in srgb, var(--ink) 4%, var(--bg)); font-size: 1.05rem; line-height: 1.7; }
  article :global(h3) { margin: 0 0 1.25rem; font: 800 clamp(2rem, 4vw, 3rem)/1.08 var(--display); }
  article :global(h4), article :global(h5), article :global(h6) { margin: 1.6em 0 .45em; line-height: 1.3; }
  article :global(a) { text-decoration-color: var(--red); text-underline-offset: .2em; }
  article :global(img) { max-width: 100%; height: auto; vertical-align: middle; margin-block: .25rem; }
  article :global(blockquote) { margin-inline: 0; padding-inline-start: 1rem; border-inline-start: 3px solid var(--red); }
  article :global(pre), article :global(table) { display: block; max-width: 100%; overflow-x: auto; }
  article :global(th), article :global(td) { padding: .35rem .65rem; border-bottom: 1px solid color-mix(in srgb, var(--ink) 24%, transparent); }

  @media (min-width: 761px) {
    .contents { position: sticky; top: 1rem; max-height: calc(100vh - 2rem); overflow-y: auto; }
  }
  @media (max-width: 760px) {
    .reader-layout { grid-template-columns: minmax(0, 1fr); }
    .contents { columns: 2 11rem; column-gap: .9rem; }
    .contents h3 { break-after: avoid; }
    .contents ul { break-inside: avoid; }
    .contents-link { display: inline-block; margin-bottom: .75rem; font-size: .85rem; }
  }
</style>
