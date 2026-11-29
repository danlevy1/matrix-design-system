import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// Server tests run in Node; widget tests opt into jsdom with a file comment.
export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    css: false,
  },
})
