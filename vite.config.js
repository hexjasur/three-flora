import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { page, sitemap } from './src/app/page.js';

const at = (p) => fileURLToPath(new URL(p, import.meta.url));

// The demo site: one static page per language, both written by src/app/page.js.
export default defineConfig({
  root: at('./src/app'),
  base: './',
  build: {
    outDir: at('./dist'),
    emptyOutDir: true,
    chunkSizeWarningLimit: 900,
    rollupOptions: { input: [at('./src/app/index.html'), at('./src/app/uz/index.html')] },
  },
  plugins: [{
    name: 'pages',
    transformIndexHtml: { order: 'pre', handler: (html, { path }) => (html.includes('<!-- The page is written') ? page(path.includes('/uz/') ? 'uz' : 'en') : html) },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap() });
    },
  }],
});
