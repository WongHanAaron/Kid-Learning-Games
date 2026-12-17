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

test('GameCard: clicking the card opens the detail modal, not the game', () => {
  renderCard('shape-sort');
  fireEvent.click(screen.getByTestId('game-card-shape-sort'));
  // Modal opens and we stay on the home route.
  expect(screen.getByRole('dialog', { name: 'Shape Sort details' })).toBeInTheDocument();
  expect(screen.getByTestId('at-home')).toBeInTheDocument();
  expect(screen.queryByTestId('at-game')).not.toBeInTheDocument();
});

test('GameCard: the Play button navigates to the game route', () => {
  renderCard('shape-sort');
  fireEvent.click(screen.getByTestId('play-shape-sort'));
  expect(screen.getByTestId('at-game')).toBeInTheDocument();
  expect(screen.queryByTestId('at-home')).not.toBeInTheDocument();
});

test('GameCard: the modal Play button navigates to the game route', () => {
  renderCard('shape-sort');
  fireEvent.click(screen.getByTestId('game-card-shape-sort'));
  fireEvent.click(screen.getByTestId('detail-play-shape-sort'));
  expect(screen.getByTestId('at-game')).toBeInTheDocument();
});

test('GameCard: Escape closes the detail modal', () => {
  renderCard('shape-sort');
  fireEvent.click(screen.getByTestId('game-card-shape-sort'));
  expect(screen.getByRole('dialog', { name: 'Shape Sort details' })).toBeInTheDocument();
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(
    screen.queryByRole('dialog', { name: 'Shape Sort details' })
  ).not.toBeInTheDocument();
});
