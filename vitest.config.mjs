import { transformWithOxc } from 'vite';
import { defineConfig } from 'vitest/config';

const jsxInJsPlugin = {
  name: 'jsx-in-js',
  enforce: 'pre',
  async transform(code, id) {
    if (!id.includes('node_modules') && id.endsWith('.js')) {
      return transformWithOxc(code, id, {
        lang: 'jsx',
        jsx: { runtime: 'automatic' },
      });
    }
    return null;
  },
};

export default defineConfig({
  plugins: [jsxInJsPlugin],
  test: {
    environment: 'node',
    include: ['src/**/__tests__/**/*.test.js'],
  },
});
