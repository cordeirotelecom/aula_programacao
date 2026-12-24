import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        portal: 'index.html',
        sala: 'sala.html',
        aula: 'aula.html',
      },
    },
  },
});
