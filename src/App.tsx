// Router: Home / Category / Game. Phase 2 wires the browse UI; the Game page
// is a placeholder until Phase 4 mounts the real Phaser factory.
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { HomePage } from '@/platform/pages/Home';
import { CategoryPage } from '@/platform/pages/Category';
import { GamePage } from '@/platform/pages/Game';

// The app is served under a subdirectory on GitHub Pages; the router basename
// must match Vite's base. import.meta.env.BASE_URL stays in sync with the
// `base` in vite.config.ts automatically.
const basename = import.meta.env.BASE_URL.replace(/\/$/, '');

export function App() {
  return (
    <BrowserRouter basename={basename}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/category/:id" element={<CategoryPage />} />
        <Route path="/games/:id" element={<GamePage />} />
      </Routes>
    </BrowserRouter>
  );
}
