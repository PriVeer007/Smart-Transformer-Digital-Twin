import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
export default defineConfig({
    base: './',
    plugins: [react()],
    server: { port: 5173 },
    preview: { port: 4173 },
    build: {
        chunkSizeWarningLimit: 1000,
    },
    test: {
        environment: 'jsdom',
        setupFiles: './src/test/setup.ts',
        include: ['src/**/*.test.ts'],
    },
});
