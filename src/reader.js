import { mount } from 'svelte';
import './app.css';
import MarkdownReader from './lib/MarkdownReader.svelte';

mount(MarkdownReader, { target: document.getElementById('app') });
