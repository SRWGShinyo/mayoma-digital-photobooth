import { defineConfig, type UserConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ command }): UserConfig => ({
  plugins: [react()],
  // In dev, use '/' so local assets resolve normally.
  // In production build, use the full GitHub Pages path.
  base: command === 'build'
    ? '/yohann-degli-esposti-ibm/ibm-digital-photobooh/'
    : '/',
}))
