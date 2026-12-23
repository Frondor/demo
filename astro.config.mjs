import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://frondor.github.io',
  base: '/demo',
  output: 'static',
  trailingSlash: 'always',
  outDir: process.env.DEMO_BUILD_DIR || './dist',
  cacheDir: process.env.DEMO_CACHE_DIR || './node_modules/.astro',
  vite: { cacheDir: process.env.DEMO_VITE_CACHE_DIR || './node_modules/.vite' },
  devToolbar: { enabled: false },
});
