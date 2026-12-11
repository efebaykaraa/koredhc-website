import { mount } from 'svelte';
import './app.css';
import App from './App.svelte';
import { readerUrl } from './lib/data.js';

function redirectOldReaderLink() {
  const hash = window.location.hash;
  if (hash !== '#okuyucu' && !hash.startsWith('#oku/')) return false;

  window.location.replace(`${readerUrl}${hash === '#okuyucu' ? '' : hash}`);
  return true;
}

if (!redirectOldReaderLink()) {
  const { pathname, search, hash } = window.location;
  const base = import.meta.env.BASE_URL;
  if (pathname === base) {
    window.history.replaceState(window.history.state, '', `${base}index.html${search}${hash}`);
  }

  window.addEventListener('hashchange', redirectOldReaderLink);
  mount(App, { target: document.getElementById('app') });
}
