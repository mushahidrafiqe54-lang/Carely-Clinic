import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';
import {computeWorkspaceVersion} from './appVersion';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'inject-app-version-meta',
        transformIndexHtml(html: string) {
          const version = computeWorkspaceVersion(__dirname);
          const metaTag = `<meta name="app-version" content="${version}" />`;
          if (html.includes('name="app-version"')) {
            return html.replace(/<meta\s+name=["']app-version["'][^>]*>/i, metaTag);
          }
          return html.replace('</head>', `    ${metaTag}\n  </head>`);
        },
      },
      {
        name: 'disable-hmr-client-websocket',
        apply: 'serve',
        enforce: 'post',
        transform(code: string, id: string) {
          if (process.env.DISABLE_HMR !== 'true') {
            return null;
          }
          const cleanId = id.split('?', 1)[0].replace(/\\/g, '/');
          if (!cleanId.endsWith('/vite/dist/client/client.mjs')) {
            return null;
          }
          const startMarker = 'const transport = normalizeModuleRunnerTransport((() => {';
          const endMarker = '})());';
          const startIdx = code.indexOf(startMarker);
          if (startIdx === -1) {
            return null;
          }
          const endIdx = code.indexOf(endMarker, startIdx);
          if (endIdx === -1) {
            return null;
          }
          const noopTransport =
            'const transport = normalizeModuleRunnerTransport({ async connect() {}, async disconnect() {}, send() {} });';
          return {
            code:
              code.slice(0, startIdx) +
              noopTransport +
              code.slice(endIdx + endMarker.length),
            map: null,
          };
        },
      },
      VitePWA({
        registerType: 'prompt',
        useCredentials: true,
        includeAssets: [
          'favicon.png',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
          'pwa-screenshot-desktop.jpg',
          'pwa-screenshot-mobile.jpg',
        ],
        manifest: {
          id: '/',
          name: 'Dr. Saleem Tabani Clinic',
          short_name: 'TabaniCare',
          description:
            'Compassionate, modern family healthcare clinic — appointments, medicines, lab tests, and online consultations on Phone & PC.',
          theme_color: '#1D3729',
          background_color: '#F6F7F4',
          display: 'standalone',
          orientation: 'any',
          start_url: '/',
          scope: '/',
          categories: ['medical', 'health', 'lifestyle'],
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
          screenshots: [
            {
              src: '/pwa-screenshot-desktop.jpg',
              sizes: '1280x720',
              type: 'image/jpeg',
              form_factor: 'wide',
              label: 'Dr. Saleem Tabani Clinic — Desktop App',
            },
            {
              src: '/pwa-screenshot-mobile.jpg',
              sizes: '720x1280',
              type: 'image/jpeg',
              form_factor: 'narrow',
              label: 'Dr. Saleem Tabani Clinic — Mobile App',
            },
          ],
        },
        workbox: {
          globPatterns: [
            '**/*.{js,css,html,ico,svg,woff,woff2}',
          ],
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /\.(?:png|jpg|jpeg|webp|gif)$/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'clinic-images-cache',
                expiration: {
                  maxEntries: 80,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: true,
          type: 'classic',
        },
      }),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
