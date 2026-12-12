import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

// Deploy base: "/" for a custom domain (lalithkumaru.com) or a user site,
// "/<repo>/" for github.io/<repo>. The GitHub workflow sets SITE_BASE.
const SITE_BASE = process.env.SITE_BASE || '/';

// The code uses root-relative paths like "/assets/..."; prefix them with the base when deployed in a sub-folder.
function prefixPublicAssets(base: string) {
  const re = /(["'`(])\/(assets|src\/assets)\//g;
  return {
    name: 'prefix-public-assets',
    apply: 'build' as const,
    enforce: 'post' as const,
    renderChunk(code: string) {
      return base === '/' ? null : {code: code.replace(re, `$1${base}$2/`), map: null};
    },
    generateBundle(_: unknown, bundle: Record<string, any>) {
      if (base === '/') return;
      for (const f of Object.values(bundle)) {
        if (f.type === 'asset' && /\.(css|html)$/.test(f.fileName) && typeof f.source === 'string') {
          f.source = f.source.replace(re, `$1${base}$2/`);
        }
      }
    },
  };
}

export default defineConfig(() => {
  return {
    base: SITE_BASE,
    plugins: [
      prefixPublicAssets(SITE_BASE),
      react(),
      tailwindcss(),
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
    resolve: {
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
