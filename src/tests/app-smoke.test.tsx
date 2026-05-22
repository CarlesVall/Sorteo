import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { Layout } from '../components/Layout';
import { HomePage } from '../features/home/HomePage';
import { RoulettePage } from '../features/roulette/RoulettePage';
import { SavedEntriesPage } from '../features/savedEntries/SavedEntriesPage';
import { TeamsPage } from '../features/teams/TeamsPage';
import { storageKeys } from '../lib/storage';

function renderPage(page: ReactNode) {
  return render(
    <MemoryRouter>
      <Layout>{page}</Layout>
    </MemoryRouter>,
  );
}

describe('app smoke render', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders the home page', () => {
    renderPage(<HomePage />);

    expect(screen.getByRole('heading', { name: /cirsa/i })).toBeTruthy();
    expect(screen.getByRole('link', { name: /ruleta/i })).toBeTruthy();
    expect(screen.getByRole('link', { name: /equipos/i })).toBeTruthy();
  });

  it('renders the roulette page', () => {
    renderPage(<RoulettePage />);

    expect(screen.getByRole('button', { name: /realizar sorteo/i })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /opciones/i })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /fichas guardadas/i })).toBeTruthy();
  });

  it.each(['Enter', ' '])('starts the roulette draw with the %s global shortcut', async (key) => {
    seedRouletteEntries();
    renderPage(<RoulettePage />);

    fireEvent.keyDown(window, { key });

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /sorteando/i })).toBeTruthy();
    });
  });

  it('does not start the roulette draw while an input has focus', () => {
    seedRouletteEntries();
    renderPage(<RoulettePage />);

    screen.getByLabelText(/anadir opcion/i).focus();
    fireEvent.keyDown(window, { key: 'Enter' });

    expect(screen.getByRole('button', { name: /realizar sorteo/i })).toBeTruthy();
  });

  it('renders the teams page', () => {
    renderPage(<TeamsPage />);

    expect(screen.getByRole('button', { name: /generar equipos/i })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /participantes/i })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /fichas guardadas/i })).toBeTruthy();
  });

  it('renders the saved entries page', () => {
    renderPage(<SavedEntriesPage />);

    expect(screen.getByRole('button', { name: /guardar ficha/i })).toBeTruthy();
    expect(screen.getByRole('textbox', { name: /nombre/i })).toBeTruthy();
  });
});

function seedRouletteEntries() {
  window.localStorage.setItem(
    storageKeys.rouletteEntries,
    JSON.stringify([
      { id: '1', name: 'Ana' },
      { id: '2', name: 'Carlos' },
    ]),
  );
}
