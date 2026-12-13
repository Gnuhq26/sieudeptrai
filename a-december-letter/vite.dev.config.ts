import { defineConfig, mergeConfig } from 'vite';
import { mockAuth } from './dev/mock-auth.ts';
import base from './vite.config.ts';

export default defineConfig(({ command, isPreview, mode }) => {
  if (command !== 'serve' || isPreview || mode === 'production') {
    throw new Error('The mock authentication config is restricted to the development server.');
  }

  return mergeConfig(base, { plugins: [mockAuth()] });
});
