import { createHash } from 'node:crypto';
import { lstatSync, readFileSync } from 'node:fs';

const publicFiles = ['theme-init.js', 'manifest.webmanifest', 'icon.svg'];

// Only files produced by this build can enter the application cache.
export function offlineBuild() {
  return {
    name: 'salon-offline-build',
    apply: 'build',
    enforce: 'post',
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        for (const font of ['inter', 'jetbrains-mono']) {
          // Resolve licences beside the installed fonts, including hoisted installs.
          const manifest = import.meta.resolve('@fontsource-variable/' + font + '/package.json');
          this.emitFile({
            type: 'asset', fileName: 'licenses/' + font + '.txt',
            source: readFileSync(new URL('./LICENSE', manifest)),
          });
        }
        // Search files describe the public homepage only. They never enter the
        // offline cache, which must keep working even when a crawler file is missing.
        const home = 'https://salon-studio-pro.vercel.app/';
        this.emitFile({
          type: 'asset', fileName: 'robots.txt',
          source: 'User-agent: *\nAllow: /\n\nSitemap: ' + home + 'sitemap.xml\n',
        });
        this.emitFile({
          type: 'asset', fileName: 'sitemap.xml',
          source: '<?xml version="1.0" encoding="UTF-8"?>\n' +
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
            '  <url><loc>' + home + '</loc></url>\n</urlset>\n',
        });
        // Keep Google's public proof on this project only, never on a fork.
        // Its contents must match the downloaded HTML file exactly, without a newline.
        if (process.env.VERCEL_PROJECT_PRODUCTION_URL === new URL(home).hostname) {
          const fileName = 'google00790ea79a47e2ad.html';
          this.emitFile({ type: 'asset', fileName, source: 'google-site-verification: ' + fileName });
        }
        const hash = createHash('sha256');
        const files = Object.keys(bundle).filter(file =>
          file === 'index.html' || /^assets\/[\w.-]+\.(js|css|woff2)$/.test(file)).sort();
        if (!files.includes('index.html')) this.error('Offline shell is missing its start page.');
        for (const name of files) {
          const item = bundle[name];
          hash.update(name).update(item.type === 'chunk' ? item.code : item.source);
        }
        // Hash and publish the same bytes. A stray report or backup in public/
        // must never become a downloadable asset in a production build.
        for (const name of [...publicFiles, '404.html']) {
          const path = new URL('../public/' + name, import.meta.url);
          if (!lstatSync(path).isFile()) this.error('Expected a regular file: ' + name);
          const source = readFileSync(path);
          this.emitFile({ type: 'asset', fileName: name, source });
          if (name === '404.html') continue; // Hosted errors are outside the app shell.
          files.push(name);
          hash.update(name).update(source);
        }
        const worker = readFileSync(new URL('./offline-worker.js', import.meta.url), 'utf8');
        const version = hash.update(worker).digest('hex').slice(0, 24);
        // Pair the HTML with the worker that can serve all its lazy imports.
        const page = bundle['index.html'];
        page.source = Buffer.from(page.source).toString('utf8').replace(
          '</head>', `<meta name="salon-build" content="${version}">\n  </head>`
        );
        this.emitFile({
          type: 'asset', fileName: 'sw.js',
          source: worker.replace('__VERSION__', version).replace('__FILES__', JSON.stringify(files.map(name => '/' + name))),
        });
      },
    },
  };
}
