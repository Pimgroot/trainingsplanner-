import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        lsvv: { DEFAULT: '#2e7d32', dark: '#1b5e20', light: '#4caf50', pale: '#e8f5e9' },
      },
    },
  },
  plugins: [],
}
export default config
