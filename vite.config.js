import { fileURLToPath } from 'node:url';
import { basename } from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import sharp from 'sharp';

const textureQuery = '?hero-texture';
const heroTextures = {
  name: 'hero-textures',
  apply: 'build',
  enforce: 'pre',
  async load(id) {
    if (!id.endsWith(textureQuery)) return;

    const filename = id.slice(0, -textureQuery.length);
    const source = await sharp(filename).webp({ lossless: true }).toBuffer();
    const asset = this.emitFile({ type: 'asset', name: `${basename(filename, '.png')}.webp`, source });
    return `export default import.meta.ROLLUP_FILE_URL_${asset};`;
  }
};

export default defineConfig({
  base: './',
  plugins: [heroTextures, tailwindcss(), svelte()],
  build: {
    sourcemap: true,
    cssCodeSplit: false,
    rollupOptions: {
      input: [
        fileURLToPath(new URL('./index.html', import.meta.url)),
        fileURLToPath(new URL('./okuyucu/index.html', import.meta.url))
      ]
    }
  }
});
