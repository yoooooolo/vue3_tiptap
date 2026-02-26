import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig(({ command }) => {
  const isLib = command === 'build'
  return {
    plugins: [vue()],
    build: isLib
      ? {
          lib: {
            entry: resolve(__dirname, 'src/index.js'),
            name: 'WordEditor',
            fileName: (format) => `word-editor.${format === 'es' ? 'es' : 'umd'}.js`,
            formats: ['es', 'umd']
          },
          rollupOptions: {
            external: ['vue', 'vue-router'],
            output: {
              globals: { vue: 'Vue', 'vue-router': 'VueRouter' },
              assetFileNames: 'word-editor.[ext]',
              exports: 'named'
            }
          },
          cssCodeSplit: false,
          sourcemap: true
        }
      : {}
  }
})
