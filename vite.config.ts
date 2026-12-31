import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

// version.json beside the page: the game reads it to offer a refresh when a new build is live (src/ui/update.ts)
const version = JSON.parse(readFileSync('package.json', 'utf8')).version as string;
const versionFile = {
  name: 'version-json',
  generateBundle(this: any) { this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ version }) }); },
};

// base './' so the build works from a GitHub Pages sub-path (https://<user>.github.io/S3/)
export default defineConfig({
  base: './',
  plugins: [versionFile],
  define: { __VERSION__: JSON.stringify(version) },
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
} as any);
