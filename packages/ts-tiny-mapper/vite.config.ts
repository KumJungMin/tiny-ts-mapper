import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  assetsInclude: ['**/*.node'],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  build: {
    lib: {
      entry: path.resolve(__dirname, 'src/index.ts'),
      name: 'ts-tiny-mapper',
      fileName: (format) => (format === 'cjs' ? 'index.cjs' : 'index.js'),
      formats: ['es', 'cjs'],
    },
    rollupOptions: {
      external: ['typescript'],
    },
    outDir: 'dist',
  },
});
