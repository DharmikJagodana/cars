import {defineConfig} from 'astro/config';
import sitemap from '@astrojs/sitemap';
import site from './src/site.config.mjs';
export default defineConfig({
  site:process.env.SITE_URL||site.url,
  output:'static',
  trailingSlash:'always',
  build:{format:'directory',inlineStylesheets:'never'},
  integrations:[sitemap({serialize:item=>({...item,lastmod:site.updated})})],
  vite:{build:{assetsInlineLimit:0,chunkSizeWarningLimit:900}},
  devToolbar:{enabled:false},
});
