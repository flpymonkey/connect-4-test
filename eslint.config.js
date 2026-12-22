const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

const FORBIDDEN_DOM_TAGS = [
  'div',
  'span',
  'p',
  'button',
  'input',
  'form',
  'a',
  'img',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'ul',
  'ol',
  'li',
  'section',
  'main',
  'header',
  'footer',
];

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', '.expo/*', 'playwright-report/*', 'test-results/*'],
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/**/*.web.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: `JSXOpeningElement[name.name=/^(${FORBIDDEN_DOM_TAGS.join('|')})$/]`,
          message:
            'Raw HTML elements break iOS/Android. Use React Native primitives (View, Text, Pressable, TextInput) or put web-only markup inside a *.web.tsx file.',
        },
      ],
    },
  },
]);
