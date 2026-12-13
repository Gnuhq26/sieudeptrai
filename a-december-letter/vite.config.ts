import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const app = path('./app/');

export default defineConfig({
  root: app,
  publicDir: false,
  appType: 'mpa',
  server: {
    host: '127.0.0.1',
    strictPort: true,
    fs: {
      allow: [app, path('./node_modules/@fontsource/'), path('./node_modules/vite/')],
    },
  },
  preview: {
    host: '127.0.0.1',
    strictPort: true,
  },
  build: {
    outDir: path('./dist/'),
    emptyOutDir: true,
    assetsInlineLimit: 0,
    sourcemap: false,
  },
  plugins: [{
    name: 'public-build-boundary',
    apply: 'build',
    generateBundle(_options, bundle) {
      const appPath = app.replaceAll('\\', '/');
      for (const artifact of Object.values(bundle)) {
        if (artifact.type !== 'chunk') continue;
        const outsideApp = artifact.moduleIds.find((id) => {
          const normalized = id.replaceAll('\\', '/');
          return !normalized.startsWith(appPath) &&
            !normalized.includes('/node_modules/') && !normalized.startsWith('\0');
        });

        if (outsideApp) {
          this.error(`Public build imported a module outside the app: ${outsideApp}`);
        }
      }

      for (const family of ['cormorant-garamond', 'lora']) {
        this.emitFile({
          type: 'asset',
          fileName: `font-licenses/${family}.txt`,
          source: readFileSync(path(`./node_modules/@fontsource/${family}/LICENSE`)),
        });
      }
    },
  }],
});
