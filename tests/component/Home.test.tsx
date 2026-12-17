import { test, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HomePage } from '@/platform/pages/Home';
import { CATEGORIES, GAMES } from '@/platform/data/registry';

function renderHome() {
  return render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>
  );
}

test('Home renders the title and every category tab', () => {
  renderHome();
  expect(screen.getByRole('heading', { name: 'Learning Games' })).toBeInTheDocument();
  for (const c of CATEGORIES) {
    expect(screen.getByTestId(`category-tab-${c.id}`)).toBeInTheDocument();
  }
});

test('Home renders a card for every registered game', () => {
  renderHome();
  for (const g of GAMES) {
    expect(screen.getByTestId(`game-card-${g.id}`)).toBeInTheDocument();
  }
});
