import { test, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { CategoryNav } from '@/platform/components/CategoryNav';
import { CATEGORIES, getGamesByCategory } from '@/platform/data/registry';

function renderNav() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route
          path="/"
          element={
            <>
              <CategoryNav active={null} />
              <span data-testid="at-home">home</span>
            </>
          }
        />
        <Route
          path="/category/:id"
          element={
            <span data-testid="at-category">
              {getGamesByCategory('puzzles').length} puzzle games
            </span>
          }
        />
      </Routes>
    </MemoryRouter>
  );
}

test('CategoryNav renders one tab per category', () => {
  renderNav();
  for (const c of CATEGORIES) {
    expect(screen.getByTestId(`category-tab-${c.id}`)).toBeInTheDocument();
  }
});

test('clicking a category tab navigates to the category route', () => {
  renderNav();
  fireEvent.click(screen.getByTestId('category-tab-puzzles'));
  expect(screen.getByTestId('at-category')).toBeInTheDocument();
  expect(screen.queryByTestId('at-home')).not.toBeInTheDocument();
});
