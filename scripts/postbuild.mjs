import fs from 'node:fs';
import path from 'node:path';

// GitHub Pages serves 404.html for unknown paths. This copies the built app
// into 404.html with a tiny redirect so deep links such as
// /emar-properties-demo/listings/BI-01 still load after a refresh.
const dist = path.resolve('dist');
const base = '/emar-properties-demo/';
const indexFile = path.join(dist, 'index.html');
const html = fs.readFileSync(indexFile, 'utf8');

const redirect = `
    <script>
      (function () {
        try {
          var target = location.pathname + location.search + location.hash;
          sessionStorage.setItem('emar_spa_redirect', target);
          location.replace('${base}');
        } catch (e) {
          location.replace('${base}');
        }
      })();
    </script>
  `;

if (!html.includes('</head>')) {
  throw new Error('postbuild: could not find </head> in dist/index.html');
}

fs.writeFileSync(path.join(dist, '404.html'), html.replace('</head>', redirect + '</head>'), 'utf8');
fs.writeFileSync(path.join(dist, '.nojekyll'), '', 'utf8');
console.log('postbuild: wrote dist/404.html and dist/.nojekyll');
