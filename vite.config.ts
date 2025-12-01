import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Charge les variables d'environnement basées sur le mode actuel (ex: .env)
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react()],
    define: {
      // Remplace process.env.API_KEY par la valeur réelle lors du build
      'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
  }
})