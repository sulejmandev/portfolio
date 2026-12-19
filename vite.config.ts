import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  resolve: { tsconfigPaths: true, dedupe: ['react', 'react-dom'] },
  assetsInclude: ['**/*.deflate'],
  build: {
    outDir: 'build',
    target: 'es2023',
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            // Cache geometry math and WebGL separately from edits to scene code.
            { name: 'three-core', test: /\/three\/build\/three\.core\.js$/, priority: 2 },
            { name: 'three-renderer', test: /\/three\/build\/three\.module\.js$/, priority: 1 },
          ],
        },
      },
    },
  },
  plugins: [
    tanstackStart({
      // All chapters share one document. Static hosting needs only the client directory.
      prerender: { enabled: true, crawlLinks: false, failOnError: true },
    }),
    viteReact(),
  ],
})
