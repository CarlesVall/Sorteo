import { createBrowserRouter } from 'react-router-dom';
import { App } from './App';
import { HomePage } from '../features/home/HomePage';
import { RoulettePage } from '../features/roulette/RoulettePage';
import { SavedEntriesPage } from '../features/savedEntries/SavedEntriesPage';
import { TeamsPage } from '../features/teams/TeamsPage';

export const router = createBrowserRouter(
  [
    {
      path: '/',
      element: <App />,
      children: [
        { index: true, element: <HomePage /> },
        { path: 'roulette', element: <RoulettePage /> },
        { path: 'fichas', element: <SavedEntriesPage /> },
        { path: 'teams', element: <TeamsPage /> },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL },
);
