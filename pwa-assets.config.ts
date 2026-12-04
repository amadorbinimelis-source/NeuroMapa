import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config';

// Genera los iconos PNG de la app a partir de public/icons/logo.svg (npm run iconos).
export default defineConfig({
  preset: {
    ...minimal2023Preset,
    maskable: { ...minimal2023Preset.maskable, resizeOptions: { background: '#15181e' } },
    apple: { ...minimal2023Preset.apple, resizeOptions: { background: '#15181e' } },
  },
  images: ['public/icons/logo.svg'],
});
