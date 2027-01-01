import { copyFileSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, relative, join } from 'node:path';

// Only these files belong in the public site. Netlify bundles functions separately.
const files = [
  'brand-design.html',
  'index.html',
  'social-growth.html',
  'video-motion.html',
  'web-development.html',
  'works.html',
  'script.js',
  'styles.css',
  'works.css',
  'robots.txt',
  'sitemap.xml',
  '_redirects',
  'assets/logo-sm.png',
  'assets/logo-sm.webp',
  'assets/NDH.jpeg',
  'assets/NDH.webp',
  'assets/ninja.webp',
  'assets/project-brand.png',
  'assets/project-brand.webp',
  'assets/project-commerce.png',
  'assets/project-commerce.webp',
  'assets/project-dashboard.png',
  'assets/project-dashboard.webp',
  'assets/project-florist.jpg',
  'assets/project-florist.webp',
  'assets/project-mobile.png',
  'assets/project-mobile.webp',
  'assets/zaylo-workshop-hero.jpg',
  'assets/fonts/ethnocentric.woff',
  'assets/fonts/inter-latin.woff2',
  'assets/fonts/inter-LICENSE.txt',
  'assets/fonts/jetbrains-mono-latin.woff2',
  'assets/fonts/jetbrains-mono-LICENSE.txt',
  'assets/fonts/space-grotesk-latin.woff2',
  'assets/fonts/space-grotesk-LICENSE.txt',
];

mkdirSync('dist', { recursive: true });
for (const entry of readdirSync('dist', { recursive: true, withFileTypes: true })) {
  if (entry.isDirectory()) continue;
  const path = relative('dist', join(entry.parentPath, entry.name)).replaceAll('\\', '/');
  if (!entry.isFile() || !files.includes(path)) throw new Error('Unexpected file in dist: ' + path);
}
for (const file of files) {
  mkdirSync(dirname('dist/' + file), { recursive: true });
  copyFileSync(file, 'dist/' + file);
}
