import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

// Config separada para e2e: corre los specs de test/ contra la app completa.
// fileParallelism desactivado para evitar choques sobre la misma BD SQLite.
export default defineConfig({
  test: {
    globals: true,
    root: './',
    include: ['test/**/*.e2e-spec.ts'],
    environment: 'node',
    setupFiles: ['./test/setup.ts'],
    fileParallelism: false,
  },
  plugins: [
    swc.vite({
      jsc: {
        parser: { syntax: 'typescript', decorators: true },
        transform: { legacyDecorator: true, decoratorMetadata: true },
        target: 'es2023',
      },
    }),
  ],
});
