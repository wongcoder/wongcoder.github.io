import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://thewongcode.net',
  output: 'static',
  vite: {
    plugins: [tailwindcss()],
  },
});
