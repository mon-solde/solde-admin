import path from 'path'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react-swc'
import { linguiMacroSwcPlugin } from '@lingui/swc-plugin/options'
import { lingui } from '@lingui/vite-plugin'

export default defineConfig({
  plugins: [react({ plugins: [linguiMacroSwcPlugin()] }), lingui()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    environment: 'jsdom',
  },
})
