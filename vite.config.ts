import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// 1つのHTMLにまとめる。どの静的ホスティングでも、そのまま置けば動く。
export default defineConfig({ root: 'game', base: './', build: { outDir: '../dist', emptyOutDir: true }, plugins: [react(), viteSingleFile()] });
