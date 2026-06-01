import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

// Vitest + NestJS: SWC transpila los decoradores y emite metadata de tipos
// (emitDecoratorMetadata), que es lo que el contenedor de DI de Nest necesita.
export default defineConfig({
  test: {
    globals: true,
    root: './',
    include: ['src/**/*.spec.ts'],
    environment: 'node',
    setupFiles: ['./test/setup.ts'],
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
