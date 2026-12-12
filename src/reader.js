import { mount } from 'svelte';
import './app.css';
import MarkdownReader from './lib/MarkdownReader.svelte';
import { registerAssetCache } from './lib/asset-cache.js';

registerAssetCache('../asset-cache.js');
mount(MarkdownReader, { target: document.getElementById('app') });
