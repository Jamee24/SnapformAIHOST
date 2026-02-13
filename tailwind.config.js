const { createGlobPatternsForDependencies } = require('@nx/angular/tailwind');
const { join } = require('path');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    'node_modules/preline/dist/*.js',
    join(__dirname, 'src/**/!(*.stories|*.spec).{ts,html}'),
    join(__dirname, 'modules/**/*.{ts,html}'),
    join(__dirname, 'libs/**/*.{ts,html}'),
    join(__dirname, 'dist/libs/**/*.{ts,html,mjs}'),
    join(__dirname, '*.{html,js,ts,mjs}'),
    ...createGlobPatternsForDependencies(__dirname),
  ],
  theme: {
    extend: {
      colors: {
        'primary': {
          50: '#F1F9FF',
          100: '#E7F5FF',
          200: '#DBF0FF',
          300: '#B4DFFF',
          400: '#0D99FF',
          500: '#0A7ACC',
        },
        'secondary': {
          100: '#F7F7F8',
          200: '#EFF0F1',
          300: '#E1E3E5',
          400: '#CDD0D3',
          500: '#9BA1A8',
          600: '#68717C',
          700: '#364251',
          800: '#1e2b3b',
          900: '#041325',
        },
        'typo': {
          100: '#EAECEF',
          200: '#D5D9DF',
          300: '#ABB4BF',
          400: '#828EA0',
          500: '#6D7B90',
          600: '#586980',
          700: '#435670',
          800: '#2E4360',
          900: '#121b26',
        },
        'success': {
          100: '#E6F7EE',
          200: '#D9F3E6',
          300: '#B0E6CC',
          400: '#00AE59',
          500: '#008B47',
        },
        'accent': {
          100: '#E6F7F6',
          200: '#D9F3F2',
          300: '#B0E7E4',
          400: '#00B2A7',
          500: '#008E86',
        },
        'alert': {
          100: '#FEECEC',
          200: '#FDD8D8',
          300: '#FCC5C5',
          400: '#EA0F0B',
          500: '#C30C09',
        },
        'p-fuchsia': {
          100: '#FCEEF7',
          800: '#AA227F'
        },
        'p-purple': {
          100: '#F6EFFB',
          800: '#712D9F'
        }
      },
       fontFamily: {
        sans: ['Inter', 'sans-serif'], // font-sans
        serif: ['Merriweather', 'serif'], // font-serif
        mono: ['ui-monospace', 'monospace'], // font-mono
      },
    },
  },
  plugins: [
    require('preline/plugin'),
  ],
};
