import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@components': resolve(__dirname, 'src/components/index.js'),
      '@api': resolve(__dirname, 'src/api/index.js'),
      '@views': resolve(__dirname, 'src/views/index.js'),
      '@hooks': resolve(__dirname, 'src/hooks/index.js'),
      '@utils': resolve(__dirname, 'src/utils/index.js'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./scripts/vitest.setup.js'],
    include: ['src/**/*.test.{js,jsx}'],
    coverage: {
      provider: 'istanbul',
      reporter: ['html'],
      reportsDirectory: './coverage',
      reportOnFailure: true,
      include: ['web/app/assets/javascripts/react/**/*.{js,jsx}'],
      exclude: ['web/app/assets/javascripts/react/**/*.test.{js,jsx}'],
    },
  },
});
