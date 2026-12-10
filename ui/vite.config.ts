import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Kiro Crew app bundle: one ESM file whose DEFAULT export is the page component.
// react, react-dom, react/jsx-runtime, @kirocrew/app-sdk(/ui) and lucide-react are
// provided by the host import map, so they stay external.
export default defineConfig({
  plugins: [react()],
  build: {
    lib: { entry: 'src/main.tsx', formats: ['es'], fileName: () => 'index.mjs' },
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    target: 'es2022',
    rollupOptions: {
      external: [
        'react',
        'react-dom',
        'react-dom/client',
        'react/jsx-runtime',
        '@kirocrew/app-sdk',
        '@kirocrew/app-sdk/ui',
        'lucide-react',
      ],
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
