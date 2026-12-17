import { test, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { GameCard } from '@/platform/components/GameCard';
import { getGameById } from '@/platform/data/registry';

function renderCard(id: string) {
  const meta = getGameById(id)!;
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route
          path="/"
          element={
            <>
              <GameCard meta={meta} />
              <span data-testid="at-home">home</span>
            </>
          }
        />
        <Route path="/games/:id" element={<span data-testid="at-game">game</span>} />
      </Routes>
    </MemoryRouter>
  );
}

test('GameCard click navigates to the game route', () => {
  renderCard('shape-sort');
  fireEvent.click(screen.getByTestId('game-card-shape-sort'));
  expect(screen.getByTestId('at-game')).toBeInTheDocument();
  expect(screen.queryByTestId('at-home')).not.toBeInTheDocument();
});
