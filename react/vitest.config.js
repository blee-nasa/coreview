import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  define: {
    __BUILD_DATE__: JSON.stringify(new Date().toISOString()),
  },
  resolve: {
    alias: {
      '@components': resolve(__dirname, 'src/components/index.ts'),
      '@/components': resolve(__dirname, 'src/components'),
      '@services': resolve(__dirname, 'src/services/index.ts'),
      '@/services': resolve(__dirname, 'src/services'),
      '@views': resolve(__dirname, 'src/views/index.ts'),
      '@/views': resolve(__dirname, 'src/views'),
      '@hooks': resolve(__dirname, 'src/hooks/index.ts'),
      '@utils': resolve(__dirname, 'src/utils/index.ts'),
      '@changelog': resolve(__dirname, '../CHANGELOG.md'),
      '@packageJson': resolve(__dirname, '../package.json'),
    },
  },
  assetsInclude: ['**/*.md'],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./scripts/vitest.setup.js'],
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'istanbul',
      reporter: ['html'],
      reportsDirectory: './coverage',
      reportOnFailure: true,
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.test.{ts,tsx}'],
    },
  },
});

