# MyShopLite

Cross-platform e-commerce sample app built with Expo (React Native + TypeScript) targeting iOS, Android, and Web.

## Getting Started

Prereqs: Node 20+, npm or yarn, Expo CLI, iOS Simulator/Android Emulator.

```bash
npm install
npm run ios    # iOS
npm run android# Android
npm run web    # Web
npm test       # Jest tests
```

## Features
- Product list with image, name, and price
- Search (client-side filtering)
- Loading, empty, and error states
- Responsive layout: 1 column mobile, 2 columns ≥ 768px
- Details screen with description, price
- Favorites toggle with AsyncStorage persistence (web/native)
- Favorites screen with real-time updates
- Cart screen with add/remove, quantity controls, persisted in AsyncStorage
- Offline caching of products list & details (AsyncStorage + NetInfo)
  - Cache-first: data is read from local storage first
  - Works offline if data was previously fetched
  - Background refresh when online
- Deep linking
  - Web: `/product/[id]`
  - Native: `myshoplite://product/[id]`
- Accessibility labels and keyboard focus on web
- Jest tests (1 component, 1 store)

## Tech Stack
- Expo + React Native (TypeScript)
- Expo Router for navigation + deep links
- Zustand for state; AsyncStorage for persistence
- @react-native-community/netinfo for offline detection
- @testing-library/react-native + jest-expo for tests
- ESLint (@react-native) + Prettier

## Architecture & Decisions
- State: Lightweight global state (favorites, cart) via Zustand for simplicity and testability; persisted in AsyncStorage.
- UI data (products) fetched from API with cache-first strategy:
  - Products cached in AsyncStorage with TTL (30 mins by default).
  - If offline, cached products shown instantly.
  - If online, background refresh updates cache.

- Components: ProductCard is a pure UI component; screens compose it. Styles via StyleSheet for RN performance.

- Persistence:
  - Favorites & Cart hydrated from AsyncStorage at app boot.
  - Products persisted in AsyncStorage (lib/api.ts).

- Performance: Memoized filtering, key-based FlatList reflow on column change, client-side pagination, images use cover mode.

- Security: No secrets stored; only product data fetched from mock API. Deep link scheme limited to myshoplite.

- Testing: Component interaction test for ProductCard; store test validates add/remove and persistence path (AsyncStorage mocked).

## Deep Linking
`package.json` sets `expo.scheme = "myshoplite"`. Web routes via Expo Router map `/product/[id]`.

## Future Improvements (Bonus)
- Categories/filtering
- Image optimization and virtualization for large lists
- More tests (screens, hooks), E2E with Detox/Playwright
- SecureStore for sensitive data (if any)
