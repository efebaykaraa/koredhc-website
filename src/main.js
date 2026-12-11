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
  if (pathname.endsWith('/index.html')) {
    window.history.replaceState(window.history.state, '', `./${search}${hash}`);
  }

  window.addEventListener('hashchange', redirectOldReaderLink);
  mount(App, { target: document.getElementById('app') });
}
