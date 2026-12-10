// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://almog.kikkey.com',
  output: 'static',
  compressHTML: true,
  devToolbar: { enabled: false },
  build: {
    inlineStylesheets: 'always',
  },
});
