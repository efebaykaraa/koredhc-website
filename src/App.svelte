<script>
  import { onMount, tick } from 'svelte';
  import Header from './lib/Header.svelte';
  import Landing from './lib/Landing.svelte';
  import MarkdownReader from './lib/MarkdownReader.svelte';
  import { folders } from './lib/data.js';

  const documents = folders.flatMap((folder) => folder.items.map((item) => ({ ...item, folder })));

  function isReaderHash(hash) {
    return hash === '#okuyucu' || hash.startsWith('#oku/');
  }

  let hash = $state(window.location.hash);
  let reading = $derived(isReaderHash(hash));
  let active = $derived(documents.find((item) => item.hash === hash) ?? documents[0]);
  let landingMounted = $state(!isReaderHash(window.location.hash));
  let readerElement = $state();

  onMount(() => {
    async function updateView() {
      const wasReading = reading;
      const next = window.location.hash;
      hash = next;
      if (!reading) landingMounted = true;

      await tick();
      if (window.location.hash !== next) return;

      if (reading) {
        readerElement?.focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: 'instant' });
      } else if (wasReading) {
        if (next === '#dosyalar') {
          document.getElementById('dosyalar')?.scrollIntoView({ behavior: 'instant' });
        } else {
          window.scrollTo({ top: 0, behavior: 'instant' });
        }
      }
    }

    window.addEventListener('hashchange', updateView);
    return () => window.removeEventListener('hashchange', updateView);
  });
</script>

<svelte:head>
  <title>{reading ? `${active.title} · Kore DHC` : 'Kore DHC Okuma Dosyası'}</title>
</svelte:head>

<Header />

{#if landingMounted}
  <div hidden={reading}>
    <Landing />
  </div>
{/if}

{#if reading}
  <MarkdownReader {active} bind:element={readerElement} />
{/if}
