import { mount } from 'svelte';
import './app.css';
import App from './App.svelte';
import { registerAssetCache } from './lib/asset-cache.js';
import { readerUrl } from './lib/data.js';

function redirectOldReaderLink() {
  const { hash, search } = window.location;
  if (hash !== '#okuyucu' && !hash.startsWith('#oku/')) return false;

  window.location.replace(`${readerUrl}${search}${hash === '#okuyucu' ? '' : hash}`);
  return true;
}

if (!redirectOldReaderLink()) {
  const { pathname, search, hash } = window.location;
  if (pathname.endsWith('/index.html')) {
    window.history.replaceState(window.history.state, '', `./${search}${hash}`);
  }

  window.addEventListener('hashchange', redirectOldReaderLink);
  registerAssetCache('./asset-cache.js');
  mount(App, { target: document.getElementById('app') });
}
