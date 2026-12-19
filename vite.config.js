import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';

const pagesBase = process.env.PAGES_BASE_PATH ?? '/ToDoList';
const buildBase = `${pagesBase.replace(/\/+$/, '')}/`;

export default defineConfig(({ command, isPreview }) => ({
  plugins: [vue(), tailwindcss()],
  base: command === 'serve' && !isPreview ? '/' : buildBase,
  server: { host: '127.0.0.1', port: 8000, strictPort: true },
  preview: { host: '127.0.0.1', strictPort: true },
}));
