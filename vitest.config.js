import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./scripts/vitest.setup.js'],
    include: ['web/**/*.test.{js,jsx}'],
    coverage: {
      provider: 'istanbul',
      reporter: ['html'],
      reportsDirectory: './coverage',
      include: ['web/app/assets/javascripts/react/**/*.{js,jsx}'],
      exclude: ['web/app/assets/javascripts/react/**/*.test.{js,jsx}'],
    },
  },
});
