import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  preview: {
    // Pxxl exposes this build at a generated *.pxxl.pro hostname.
    allowedHosts: ['.pxxl.pro', 'localhost'],
  },
})
