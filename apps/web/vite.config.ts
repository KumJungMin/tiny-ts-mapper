import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import transformer from 'ts-tiny-mapper/transformer';

export default defineConfig({
  plugins: [
    vue(),
    {
      ...transformer(),
      apply: 'build', // 빌드 시만 실행
    },
  ],
  server: {
    port: 5173,
    open: false,
  },
});
