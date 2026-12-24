import { defineConfig } from 'vitest/config';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    globals: true,
    environment: './src/test/jsdomEnv.ts',
    setupFiles: ['./src/test/setup.ts'],
    env: {
      VITE_APP_MODE: 'mock',
    },
  },
});
