import js from '@eslint/js';

const node = { process: 'readonly', URL: 'readonly', console: 'readonly', setTimeout: 'readonly' };
const browser = Object.fromEntries(['document', 'window', 'innerWidth', 'innerHeight', 'scrollY', 'devicePixelRatio', 'matchMedia', 'performance',
  'getComputedStyle', 'setTimeout', 'setInterval', 'clearInterval', 'requestAnimationFrame', 'cancelAnimationFrame', 'addEventListener',
  'location', 'history', 'scrollTo', 'HTMLCanvasElement', 'createImageBitmap', 'navigator', 'Blob',
  'IntersectionObserver', 'ResizeObserver', 'Image', 'fetch', 'AbortSignal'].map((name) => [name, 'readonly']));

export default [
  js.configs.recommended,
  {
    files: ['**/*.mjs', '**/*.js'],
    languageOptions: { ecmaVersion: 2023, sourceType: 'module', globals: { ...node, ...browser } },
  },
];
