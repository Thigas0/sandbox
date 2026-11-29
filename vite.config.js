import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// O site é HTML estático. O React só monta a ilha da cena 3D (src/scene/), carregada sob demanda.
export default defineConfig({
  plugins: [react()],
});
