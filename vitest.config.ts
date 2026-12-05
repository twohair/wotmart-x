import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import { initPreContext, preHtml, preJs, preUVueHtml, preUVueJs } from '@dcloudio/uni-cli-shared'

const platform = (process.env.WOT_X_TEST_PLATFORM || 'h5') as
  | 'mp-weixin'
  | 'mp-alipay'
  | 'app'
  | 'h5'
  | 'app-harmony'

initPreContext(platform, {}, undefined, true)

export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('.', import.meta.url)),
    },
  },
  plugins: [
    {
      name: 'uni-x-test-conditional-compilation',
      enforce: 'pre',
      transform(source, id) {
        if (/\.ts$/.test(id) && id.includes('@wot-ui/x')) {
          return { code: preJs(source, id), map: null }
        }
        if (!/\.(vue|uvue)$/.test(id)) return
        return {
          code: id.endsWith('.uvue') ? preUVueJs(preUVueHtml(source, id), id) : preJs(preHtml(source, id), id),
          map: null,
        }
      },
    },
    vue({
      include: [/\.(vue|uvue)$/],
      template: {
        compilerOptions: {
          isCustomElement: (tag) =>
            ['view', 'text', 'image', 'scroll-view', 'loading', 'navigator'].includes(tag),
        },
      },
    }),
  ],
  css: {
    preprocessorOptions: {
      scss: {
        api: 'modern-compiler',
        silenceDeprecations: ['legacy-js-api'],
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['tests/**/*.test.ts'],
    setupFiles: ['tests/setup.ts'],
  },
})
