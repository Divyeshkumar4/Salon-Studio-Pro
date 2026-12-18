import { defineConfig } from 'vite';
import { createHash } from 'node:crypto';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { offlineBuild } from './scripts/offline-build.js';
import { validateCloudBuild } from './src/utils/cloudConfig.js';

// https://vitejs.dev/config/
export default defineConfig({
  define: { 'import.meta.env.SALON_PREVIEW': JSON.stringify(process.env.VERCEL_ENV === 'preview') },
  plugins: [
    react(),
    tailwindcss(),
    offlineBuild(),
    {
      name: 'check-public-cloud-configuration',
      configResolved(config) { validateCloudBuild(config.env); },
    },
    {
      name: 'development-refresh-policy',
      apply: 'serve',
      // Vite injects its inline React refresh preamble only during development.
      transformIndexHtml(html) {
        return html.replace("script-src 'self';", "script-src 'self' 'unsafe-inline';");
      },
    },
  ],
  server: {
    host: 'localhost',
    // The Windows launcher must distinguish this checkout from an archive.
    headers: { 'X-Salon-Workspace': createHash('sha256').update(process.cwd()).digest('hex') },
    strictPort: true,
    port: 3000,
    open: false
  },
  preview: {
    host: 'localhost',
    strictPort: true,
    port: 4173
  },
  build: {
    // The offline plugin emits the three reviewed files from public/ explicitly.
    copyPublicDir: false,
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react') || id.includes('react-dom')) {
              return 'vendor-react';
            }
            if (id.includes('lucide-react')) {
              return 'vendor-icons';
            }
            return 'vendor';
          }
        },
      },
    },
  },
});
