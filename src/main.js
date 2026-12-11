import { mount } from 'svelte';
import './app.css';
import App from './App.svelte';

const { pathname, search, hash } = window.location;
if (pathname.endsWith('/index.html')) {
  window.history.replaceState(window.history.state, '', `./${search}${hash}`);
}

mount(App, { target: document.getElementById('app') });
