import {defineConfig} from 'vitest/config';
import react from '@vitejs/plugin-react';

// Tests de helpers puros (precios, formato, carrito) y de componentes con Testing Library
export default defineConfig({
    plugins: [react()],
    resolve: {tsconfigPaths: true},
    test: {
        globals:     true,
        environment: 'jsdom',
        include:     ['**/*.test.{ts,tsx}'],
        exclude:     ['node_modules', '.next'],
    },
});
