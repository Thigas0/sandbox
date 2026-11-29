import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import Scene from './Scene.jsx';

export function mountScene(host) {
  const root = createRoot(host);
  root.render(
    <StrictMode>
      <Scene />
    </StrictMode>,
  );
  return root;
}
