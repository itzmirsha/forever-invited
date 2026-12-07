import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolveWedding } from './src/weddings'
import { invitationPlugin } from './build/invitation-plugin'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const wedding = resolveWedding(env)

  return {
    plugins: [react(), tailwindcss(), invitationPlugin(wedding)],
    build: { target: 'es2020', chunkSizeWarningLimit: 700 },
  }
})
