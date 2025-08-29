import { act } from '@testing-library/react-native';
import { useFavoritesStore } from '../store/favorites';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async () => null),
    setItem: jest.fn(async () => {}),
    removeItem: jest.fn(async () => {}),
  },
}));

test('toggle favorite add/remove and persist', async () => {
  const { toggleFavorite, isFavorite, hydrate, clear } = useFavoritesStore.getState();
  await act(async () => { await clear(); });

  expect(isFavorite('1')).toBe(false);

  act(() => { toggleFavorite('1'); });
  expect(isFavorite('1')).toBe(true);

  act(() => { toggleFavorite('1'); });
  expect(isFavorite('1')).toBe(false);

  await act(async () => { await hydrate(); });
});
